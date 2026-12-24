/**
 * Converts blocks saved by earlier Juizi block add-ons (the
 * older generation in COMPATIBILITY.md) to the current block set.
 *
 * Runs as a Volto content transform (see legacy/index.js): every page load
 * converts old blocks in memory, so visitors see the current block and an
 * editor who saves writes the new format. Nothing changes in the database
 * until someone saves.
 *
 * Each converted block keeps the data it was converted from under
 * `legacyData` ({ '@type', data }), so no information is lost even where the
 * current block has no equivalent (e.g. CustomHero's multi-hero carousel).
 *
 * | Old @type        | Current @type   | Notes                                   |
 * |------------------|-----------------|-----------------------------------------|
 * | EmblaCarousel    | emblaCarousel   | same lineage; `mode` → `displayMode`    |
 * | EmblaRatings     | emblaCarousel   | reviews mode (testimonials)             |
 * | customHero       | juiziHero       | hero mode; first hero only              |
 * | buttonRow        | juiziHero       | section mode with buttons / TOC / list  |
 * | multiCard        | contentRow      | card or statistics display style        |
 * | iconLinkRow      | contentRow      | icon display style                      |
 * | hero (plone.org) | juiziHero       | same lineage, same fields; only blocks  |
 * |                  |                 | with `blockMode` (another add-on's      |
 * |                  |                 | `hero` block is left alone)             |
 */
import { normalizeButtonStyle, normalizeColorValue } from './colors';

const hasItems = (value) => Array.isArray(value) && value.length > 0;
const clone = (value) => JSON.parse(JSON.stringify(value));
const pick = (source, keys) =>
  Object.fromEntries(
    keys.filter((key) => source[key] !== undefined).map((k) => [k, source[k]]),
  );

/** Background colour: 'none' / '' meant transparent in the old blocks. */
const background = (value) =>
  !value || value === 'none' ? 'transparent' : normalizeColorValue(value);

const OVERLAYS = {
  '': 'gradient',
  none: 'none',
  'rgba(0, 0, 0, 0.3)': 'black-30',
  'rgba(0, 0, 0, 0.5)': 'black-50',
  'rgba(0, 0, 0, 0.7)': 'black-70',
  'rgba(255, 255, 255, 0.3)': 'white-30',
  'rgba(255, 255, 255, 0.5)': 'white-50',
  'rgba(255, 255, 255, 0.7)': 'white-70',
  'rgba(var(--accent-color-rgb),0.3)': 'primary-30',
  'rgba(var(--accent-color-rgb),0.5)': 'primary-50',
  'rgba(var(--accent-color-rgb),0.7)': 'primary-70',
};

/** Volto icon names used by the old IconLinkRow → Lucide names used by the
 * Content Row. Unknown names (e.g. a site's custom SVGs) are kept: the Content
 * Row also resolves custom SVGs by name, from the site's icons
 * (config.settings.juiziBlocks.icons) or its own icons/ folder. */
const ICONS = {
  link: 'Link',
  home: 'Home',
  folder: 'Folder',
  user: 'User',
  pencil: 'Pencil',
  briefcase: 'Briefcase',
  fingerprint: 'Fingerprint',
  bell: 'BellRing',
};

/** Stable ids for list items that had none: unique within their list and
 * the same on every load. */
const itemId = (item, prefix, index) =>
  item['@id'] || item.id || `legacy-${prefix}-${index}`;

const convertButtons = (buttons = []) =>
  (buttons || []).filter(Boolean).map((button, index) => ({
    '@id': itemId(button, 'button', index),
    label: button.label || button.title || '',
    link: button.link,
    ...(button.buttonStyle
      ? { buttonStyle: normalizeButtonStyle(button.buttonStyle) }
      : {}),
  }));

// ─── Converters: old data → current data (without '@type'/legacyData) ──────

function fromEmblaCarousel(old) {
  const data = { ...old };
  data.displayMode = old.displayMode || old.mode || 'full';
  // The old still row of logos: the current logo style stands still by itself
  // when the logos fit.
  if (data.displayMode === 'logo-strip') {
    data.displayMode = 'logo-marquee';
    data.logoHeight = String(parseInt(old.logoMaxHeight, 10) || 60);
    data.logoAlignment = old.logoAlignment || old.alignment || 'center';
  }
  if (old.showEffectiveDate && !old.dateDisplay) data.dateDisplay = 'effective';
  if (old.imageTopCardColor && !old.slideBackgroundColor) {
    data.slideBackgroundColor = normalizeColorValue(old.imageTopCardColor);
  }
  ['backgroundColor', 'slideBackgroundColor'].forEach((key) => {
    if (data[key]) data[key] = background(data[key]);
  });
  ['slideButtonStyle', 'listingButtonStyle', 'arrowStyle', 'headerLinkStyle']
    .filter((key) => data[key])
    .forEach((key) => {
      data[key] = normalizeButtonStyle(data[key]);
    });
  return data;
}

/** The testimonials carousel: each testimonial becomes a review (author →
 * name, testimonial → text, company → role / organisation). */
function fromEmblaRatings(old) {
  return {
    displayMode: 'reviews',
    ...pick(old, [
      'slidesToShow',
      'alignment',
      'isFullWidth',
      'loop',
      'autoplay',
      'autoplayDelay',
      'hideArrows',
      'hideDots',
      'customClass',
    ]),
    slides: (old.slides || []).filter(Boolean).map((slide, index) => ({
      '@id': itemId(slide, 'review', index),
      heading: slide.author || '',
      content: slide.testimonial || '',
      ...(slide.company ? { organisation: slide.company } : {}),
      // The reviews mode stores the rating as '0'–'5'.
      ...(slide.rating !== undefined && slide.rating !== null
        ? { rating: String(slide.rating) }
        : {}),
      ...pick(slide, ['image', 'link']),
    })),
  };
}

function fromCustomHero(old) {
  // Carousel mode showed only the additional heroes; otherwise the block's
  // own fields are the first hero. Only one hero can be converted.
  const hero =
    old.carouselEnabled && hasItems(old.heroes)
      ? { ...old, ...old.heroes[0] }
      : old;
  const layoutImage =
    old.layoutMode && old.layoutMode.startsWith('imageStack')
      ? old.decorativeImage1
      : undefined;
  return {
    blockMode: 'hero',
    // The old hero only used the page title/description when asked to.
    usePageTitle: !!old.usePageTitle,
    usePageDescription: !!old.usePageDescription,
    usePreviewImage: !!old.usePreviewImage,
    isPrimaryHeading: true,
    hideTitle: false,
    preheader: hero.preheader || '',
    title: hero.title || '',
    subtitle: hero.subtitle || '',
    ...pick(hero, [
      'heroLogo',
      'logoPosition',
      'logoSize',
      'backgroundImage',
      'backgroundVideo',
      'backgroundPosition',
      'horizontalLayout',
      'smallButtons',
      'showBreadcrumbs',
      'showPublicationDate',
      'useH2',
      'useH3',
      'isFullWidth',
    ]),
    // "Use block titles" listed the other blocks' titles, which are h2s, even
    // with "h2" itself off.
    ...(old.useTOC && old.useBlockTitles ? { useH2: true } : {}),
    alignment:
      hero.alignment || (old.layoutMode === 'center' ? 'center' : 'left'),
    overlayStyle: OVERLAYS[hero.backgroundColor || ''] || 'gradient',
    paddingTop: hero.topPaddingDesktop || 'default',
    paddingBottom: 'default',
    buttonsDisplayMode: old.useTOC ? 'toc' : 'buttons',
    buttons: convertButtons(hero.buttons),
    ...(layoutImage ? { sideImage: layoutImage } : {}),
    customClass: [
      old.customClass,
      old.customClasses,
      // The current hero always uses light text over its media; keep the
      // old "dark text" choice available to the stylesheet.
      hero.foregroundColor === 'dark' ? 'hero-block--foreground-dark' : '',
    ]
      .filter(Boolean)
      .join(' '),
  };
}

function fromButtonRow(old) {
  return {
    blockMode: 'section',
    usePageTitle: false,
    usePageDescription: false,
    isPrimaryHeading: false,
    hideTitle: false,
    preheader: old.preHeader || old.preheader || '',
    title: old.title || '',
    subtitle: old.text || '',
    backgroundColor: background(old.backgroundColor),
    ...pick(old, [
      'backgroundImage',
      'isFullWidth',
      'smallButtons',
      'useH2',
      'useH3',
      'customClass',
    ]),
    alignment: old.alignment || 'left',
    horizontalLayout: old.buttonsPosition === 'beside',
    buttonsDisplayMode: old.useTOC
      ? 'toc'
      : old.displayAsList
        ? 'list'
        : 'buttons',
    buttons: convertButtons(old.buttons),
  };
}

function fromMultiCard(old) {
  const shared = {
    ...pick(old, [
      'preheaderText',
      'headerText',
      'descriptionText',
      'columns',
      'customClass',
      'showViewAll',
      'viewAllText',
      'viewAllUrl',
      'mobileCarousel',
      'statsFormatK',
      'statAnimationMs',
    ]),
    headerAlignment: old.headerAlignment || old.alignment || 'left',
    itemsAlignment: old.blockAlignment || old.alignment || 'left',
    backgroundColor: background(old.blockBackgroundColor),
    ...(old.viewAllStyle
      ? { viewAllStyle: normalizeButtonStyle(old.viewAllStyle) }
      : {}),
    ...(old.mobileCarouselAutoplay !== undefined
      ? { mobileAutoplay: old.mobileCarouselAutoplay }
      : {}),
    ...(old.mobileCarouselDots !== undefined
      ? { mobileDots: old.mobileCarouselDots }
      : {}),
  };

  if (old.useStatistics) {
    return {
      ...shared,
      displayMode: 'statistics',
      items: (old.statistics || []).filter(Boolean).map((stat, index) => ({
        '@id': itemId(stat, 'stat', index),
        title: stat.label || 'Statistic',
        ...pick(stat, ['value', 'suffix', 'label', 'extraInfo']),
        ...(stat.url ? { link: stat.url } : {}),
      })),
    };
  }

  const cardBackground = old.cardBackgroundColor
    ? background(old.cardBackgroundColor)
    : undefined;
  return {
    ...shared,
    displayMode: 'card',
    imageCardStyle:
      !old.imagePosition || old.imagePosition === 'background'
        ? 'overlay'
        : 'above',
    items: (old.items || []).filter(Boolean).map((card, index) => ({
      '@id': itemId(card, 'card', index),
      title: card.title || 'Card',
      heading: card.title || '',
      text: card.description || '',
      ...pick(card, ['image', 'preheader']),
      ...(card.url ? { link: card.url } : {}),
      ...(card.linkText ? { buttonText: card.linkText } : {}),
      // 'arrow' made the whole card the link; an empty style does that now.
      ...(card.buttonStyle && card.buttonStyle !== 'arrow'
        ? { buttonStyle: normalizeButtonStyle(card.buttonStyle) }
        : {}),
      ...(cardBackground ? { backgroundColor: cardBackground } : {}),
    })),
  };
}

function fromIconLinkRow(old) {
  const itemBackground =
    old.itemBackgroundColor && old.itemBackgroundColor !== 'none'
      ? background(old.itemBackgroundColor)
      : undefined;
  return {
    displayMode: 'icon',
    headerText: old.headerText || old.header || '',
    headerAlignment: old.headerAlignment || 'center',
    itemsAlignment: old.itemsAlignment || 'center',
    columns: old.columns || 4,
    backgroundColor: background(old.backgroundColor),
    ...pick(old, ['mobileCarousel', 'customClass']),
    items: (old.items || []).filter(Boolean).map((item, index) => ({
      '@id': itemId(item, 'item', index),
      title: item.heading || item.text || 'Item',
      icon: ICONS[item.icon] || item.icon || 'Link',
      heading: item.heading || '',
      text: item.text || '',
      ...(item.href ? { link: item.href } : {}),
      ...(itemBackground ? { backgroundColor: itemBackground } : {}),
    })),
    ...(old.showButton
      ? {
          showViewAll: true,
          viewAllText: old.buttonLabel || 'View all',
          viewAllUrl: old.buttonLink,
          viewAllPosition: 'below',
          ...(old.buttonStyle
            ? { viewAllStyle: normalizeButtonStyle(old.buttonStyle) }
            : {}),
        }
      : {}),
  };
}

/** plone.org's Hero (block type `hero`): copied from the same code as the
 * Juizi Hero, with the same field names, stored values and fallbacks for
 * unset fields, so the data carries over unchanged. A separate copy, so the
 * block and its legacyData share no objects. */
const fromPloneOrgHero = (old) => clone(old);

/** Only plone.org's Hero has `blockMode`; other add-ons also register a
 * block called `hero` (e.g. @kitconcept/volto-hero-block). */
const isPloneOrgHero = (block) =>
  block.blockMode === 'hero' || block.blockMode === 'section';

export const LEGACY_BLOCKS = {
  EmblaCarousel: { type: 'emblaCarousel', convert: fromEmblaCarousel },
  EmblaRatings: { type: 'emblaCarousel', convert: fromEmblaRatings },
  customHero: { type: 'juiziHero', convert: fromCustomHero },
  buttonRow: { type: 'juiziHero', convert: fromButtonRow },
  multiCard: { type: 'contentRow', convert: fromMultiCard },
  iconLinkRow: { type: 'contentRow', convert: fromIconLinkRow },
  hero: {
    type: 'juiziHero',
    convert: fromPloneOrgHero,
    matches: isPloneOrgHero,
  },
};

/** Converts one block's data, or returns it unchanged if it isn't legacy. */
export function convertLegacyBlock(block) {
  const legacy = block && LEGACY_BLOCKS[block['@type']];
  if (!legacy || (legacy.matches && !legacy.matches(block))) return block;
  const original = clone(block);
  const converted = legacy.convert(original);
  return {
    ...converted,
    '@type': legacy.type,
    // Keep Volto's own per-block keys (styles, theme, …).
    ...pick(block, ['styles', 'theme']),
    legacyData: { '@type': block['@type'], data: original },
  };
}

/**
 * Current blocks saved before a field was renamed or became required. The
 * old key is kept, so nothing is lost. Every rule is applied, in order, so a
 * block that needs more than one repair gets them all.
 * - Carousel: only renders once `displayMode` is set; older saves only had
 *   `mode`.
 * - Content Row: its style field was `variation` until VLT's CSS turned out
 *   to hide the fourth option of any field with that id ("Image card").
 * - Content Row: plone.org's copy stored "icon or number to the left" as
 *   `iconLeft: true`; the current block has `iconPosition`.
 */
const REPAIRS = [
  (block) =>
    block['@type'] === 'emblaCarousel' && !block.displayMode && block.mode
      ? { displayMode: block.mode }
      : null,
  (block) =>
    block['@type'] === 'contentRow' && !block.displayMode && block.variation
      ? { displayMode: block.variation }
      : null,
  (block) =>
    block['@type'] === 'contentRow' &&
    !block.iconPosition &&
    block.iconLeft === true
      ? { iconPosition: 'left' }
      : null,
];

export function repairCurrentBlock(block) {
  if (!block) return block;
  return REPAIRS.reduce((current, repair) => {
    const changes = repair(current);
    return changes ? { ...current, ...changes } : current;
  }, block);
}
