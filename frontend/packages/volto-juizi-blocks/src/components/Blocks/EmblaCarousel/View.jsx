/* eslint-disable no-restricted-syntax */
import React, { useEffect, useState } from 'react';
import cx from 'classnames';
import { useDispatch, useSelector } from 'react-redux';
import { useIntl } from 'react-intl';
import { searchContent } from '@plone/volto/actions';
import { flattenToAppURL } from '@plone/volto/helpers';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { Star } from 'lucide-react';
import './carousel-base.css';
import './carousel.css';
import '../_shared/skeleton.css';
import {
  getButtonClasses,
  getColorTextStyle,
  isColorDark,
} from '../../../config/colors';
import NavArrowIcon from '../_shared/NavArrowIcon';
import BlockPlaceholder from '../_shared/BlockPlaceholder';
import BlockWrapper from '../_shared/BlockWrapper';
import BlockErrorBoundary from '../_shared/BlockErrorBoundary';
import EditHint from '../_shared/EditHint';
import { isEditing } from '../_shared/editMode';
import { getHref } from '../_shared/links';
import { getImageUrl, getListingImageUrl } from '../_shared/images';
import { blockAnchorId } from '../_shared/anchors';
import { paddingClasses, sizeFromChoice } from '../_shared/choices';
import { formatDate } from '../_shared/format';
import shared from '../_shared/messages';
import messages from './messages';
import {
  blockIdOf,
  headingLevels,
  levelAttrs,
  siteTitleLevel,
} from '../_shared/headingLevel';
import AutoplayToggle, { useAutoplayToggle } from '../_shared/AutoplayToggle';
import { getSiteStyle } from './siteStyles';

// Narrowest a slide gets before the carousel shows one fewer.
const MIN_SLIDE_WIDTH = 320;

// The picture for a slide: query results use their image (or preview
// image); slides added in the sidebar use the picked image, through the same
// size-aware resolver, so a 48px logo isn't served at full resolution.
const imageFor = (slide, targetSize) => {
  try {
    if (slide.isFromListing) {
      return (
        getImageUrl(slide, targetSize) ||
        getListingImageUrl(slide.link, targetSize)
      );
    }
    const image = Array.isArray(slide.image) ? slide.image[0] : slide.image;
    if (!image) return '';
    const scaledUrl = getImageUrl(image, targetSize);
    if (scaledUrl) return scaledUrl;
    return image?.['@id']
      ? `${image['@id']}/@@images/image`
      : image?.download || '';
  } catch (e) {
    return '';
  }
};

// Reviews style. The rating is stored as '0'–'5' (or not at all).
const REVIEW_STARS = [1, 2, 3, 4, 5];
// The picture is shown small (carousel.css: .review__picture).
const REVIEW_PICTURE_SIZE = 64;
const ratingOf = (slide) =>
  Math.min(5, Math.max(0, parseInt(slide.rating, 10) || 0));
const trimmed = (value) => (typeof value === 'string' ? value.trim() : '');
const hasReviewContent = (slide) =>
  !!(trimmed(slide.content) || trimmed(slide.heading) || ratingOf(slide));

// eslint-disable-next-line no-unused-vars
const getPresetConfig = (preset) => {
  switch (preset) {
    case 'loop':
      return { loop: true };
    case 'scroll':
      return { slidesToScroll: 1 };
    case 'contain':
      return { containScroll: 'trimSnaps' };
    case 'dragFree':
      return { dragFree: true };
    case 'snaps':
      return { skipSnaps: false };
    default:
      return {};
  }
};

// Utility to derive a friendly class from the color value & label
const colorToClass = (value, label) => {
  if (!value) return '';
  const varMatch = /^var\(--([^)]+)\)/.exec(value);
  if (varMatch) return `color-var-${varMatch[1].toLowerCase()}`;
  if (value.startsWith('#')) return `color-${value.slice(1).toLowerCase()}`;
  if (label) return `color-${label.toLowerCase().replace(/\s+/g, '-')}`;
  return '';
};

// Minimal decorative arrow used on slide/listing buttons when enabled.
// aria-hidden since the button's own label already conveys the link's purpose.
const SlideButtonArrow = () => (
  <svg
    className="embla__slide-btn-arrow"
    width="1em"
    height="1em"
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M3 8h10M9 4l4 4-4 4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

// Plain line-arrow used for the prev/next navigation buttons (replaces the
// old Bootstrap Icon font glyphs so the carousel has no external icon-font
// dependency). Purely decorative — the button's own aria-label carries the
// accessible name.
const EmblaCarousel = (blockProps) => {
  const { data, id, isEditMode } = blockProps;
  const intl = useIntl();
  const dispatch = useDispatch();
  const searchResults = useSelector((state) => state.search?.subrequests?.[id]);
  const allSubrequests = useSelector(
    (state) => state.search?.subrequests || {},
  );

  // Reviews are always added by hand: a carousel that was filled from site
  // content before switching to Reviews shows its own list again.
  const isReviews = (data.displayMode || data.mode) === 'reviews';
  const usesListing = !!data.useListing && !isReviews;
  // A display style the site added (siteStyles.js): it draws the slides
  const siteStyle = getSiteStyle(data.displayMode || data.mode);
  const extraFields = (siteStyle?.metadataFields || []).join(',');

  // Resolved path map: uid -> '/site/path'
  const [resolvedPaths, setResolvedPaths] = useState({});

  // When a resolveuid subrequest lands, extract the path from its first result
  useEffect(() => {
    if (!usesListing || !data.query?.query) return;
    const uidCriteria = data.query.query.filter(
      (c) =>
        c.i === 'path' &&
        c.o === 'plone.app.querystring.operation.string.absolutePath',
    );
    uidCriteria.forEach((c) => {
      if (typeof c.v !== 'string') return;
      const uid = c.v.split('::')[0];
      if (resolvedPaths[uid]) return;
      const resolveId = `${id}-resolveuid-${uid}`;
      const result = allSubrequests[resolveId];
      if (result?.items?.length > 0) {
        const path = flattenToAppURL(result.items[0]['@id']);
        setResolvedPaths((prev) => ({ ...prev, [uid]: path }));
      }
    });
  }, [allSubrequests, usesListing, data.query, id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!usesListing || !data.query?.query) return;
    const uidCriteria = data.query.query.filter(
      (c) =>
        c.i === 'path' &&
        c.o === 'plone.app.querystring.operation.string.absolutePath',
    );
    if (!uidCriteria.length) return;

    // Parse "uid::depth" — resolve each unique UID we haven't seen yet
    const toResolve = uidCriteria
      .map((c) => (typeof c.v === 'string' ? c.v.split('::')[0] : null))
      .filter(Boolean)
      .filter((uid) => !resolvedPaths[uid]);

    if (!toResolve.length) return;

    toResolve.forEach((uid) => {
      const resolveId = `${id}-resolveuid-${uid}`;
      dispatch(
        searchContent(
          '',
          {
            UID: uid,
            metadata_fields: [],
            b_size: 1,
          },
          resolveId,
        ),
      );
    });
  }, [usesListing, data.query]); // eslint-disable-line react-hooks/exhaustive-deps

  const date = (value) => formatDate(value, undefined, intl.locale);
  const renderDate = (slide) => {
    const mode = data.dateDisplay;
    if (!mode || mode === 'none') return null;
    if (mode === 'effective') {
      if (!slide.effectiveDate) return null;
      return <p className="slide-date">{date(slide.effectiveDate)}</p>;
    }
    if (mode === 'start') {
      if (slide.startDate) {
        return (
          <p className="slide-date">
            {intl.formatMessage(messages.starts, {
              date: date(slide.startDate),
            })}
          </p>
        );
      }
      if (slide.effectiveDate) {
        return <p className="slide-date">{date(slide.effectiveDate)}</p>;
      }
      return null;
    }
    return null;
  };

  const convertItemToSlide = (item) => ({
    heading: item.title || '',
    content: item.description || '',
    image: null,
    link: item,
    buttonText: data.listingButtonText || intl.formatMessage(shared.readMore),
    buttonArrow: !!data.listingButtonArrow,
    effectiveDate: item.effective || null,
    startDate: item.start || null,
    subjects: item.Subject || [],
    '@id': item['@id'] || null,
    image_field: item.image_field || null,
    image_scales: item.image_scales || null,
    preview_image_scales: item.preview_image_scales || null,
    preview_image_field: item.preview_image_field || null,
    lead_image: item.lead_image || null,
    isFromListing: true,
  });

  const getSlides = () => {
    let slides = [];
    if (usesListing && searchResults?.items && searchResults.items.length > 0) {
      let items = searchResults.items;

      // @search doesn't honour Subject.operator natively, so we enforce AND/OR client-side.
      const subjectCriterion = data.query?.query?.find(
        (c) => c.i === 'Subject',
      );
      if (
        subjectCriterion &&
        Array.isArray(subjectCriterion.v) &&
        subjectCriterion.v.length > 1
      ) {
        if (
          subjectCriterion.o === 'plone.app.querystring.operation.selection.all'
        ) {
          // AND: item must have every selected tag
          items = items.filter((item) => {
            const subjects = item.Subject || [];
            return subjectCriterion.v.every((tag) => subjects.includes(tag));
          });
        } else if (
          subjectCriterion.o === 'plone.app.querystring.operation.selection.any'
        ) {
          // OR: item must have at least one selected tag
          items = items.filter((item) => {
            const subjects = item.Subject || [];
            return subjectCriterion.v.some((tag) => subjects.includes(tag));
          });
        }
      }

      slides = items.map(convertItemToSlide);
    }
    if (!usesListing || (usesListing && data.appendManualSlides)) {
      const manualSlides = (data.slides || []).map((slide) => ({
        ...slide,
        isFromListing: false,
      }));
      slides = slides.concat(manualSlides);
    }
    // Image only: a slide without a picture is left out for visitors (dots
    // and arrows then match what's shown); editors see it flagged.
    const imageOnly = (data.displayMode || data.mode) === 'image-only';
    if (imageOnly && !isEditMode) {
      slides = slides.filter((slide) => imageFor(slide));
    }
    // Reviews: the same for a review with nothing in it yet.
    if (isReviews && !isEditMode) {
      slides = slides.filter(hasReviewContent);
    }
    return slides;
  };

  // ---- Tag filter state ----
  const parsedFilterTags = React.useMemo(() => {
    if (!data.filterTags) return [];
    return data.filterTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }, [data.filterTags]);

  const [activeTag, setActiveTag] = useState('all');

  // Reset to 'all' if tags change
  useEffect(() => {
    setActiveTag('all');
  }, [data.filterTags]);

  const allSlides = getSlides();

  // Determine which tags actually have matching slides
  const tagsWithSlides = React.useMemo(() => {
    return parsedFilterTags.filter((tag) =>
      allSlides.some((slide) => {
        const subjects = slide.subjects || slide.link?.Subject || [];
        return Array.isArray(subjects)
          ? subjects.includes(tag)
          : subjects === tag;
      }),
    );
  }, [parsedFilterTags, allSlides]);

  const slides = React.useMemo(() => {
    if (!parsedFilterTags.length || activeTag === 'all') return allSlides;
    return allSlides.filter((slide) => {
      const subjects = slide.subjects || slide.link?.Subject || [];
      return Array.isArray(subjects)
        ? subjects.includes(activeTag)
        : subjects === activeTag;
    });
  }, [allSlides, activeTag, parsedFilterTags]);

  const slidesToShow = parseInt(data.slidesToShow, 10) || 1;
  const minSlidesOnMobile = parseInt(data.minSlidesOnMobile, 10) || 1;

  // Steps down one slide at a time as the carousel narrows, so slides never
  // get narrower than MIN_SLIDE_WIDTH, but never below the mobile number.
  // Measured on the carousel itself, so a narrow column shows fewer too.
  const calculateSlidesToShow = React.useCallback(
    (width) => {
      const fewest = Math.min(slidesToShow, Math.max(1, minSlidesOnMobile));
      const fit = Math.floor(width / MIN_SLIDE_WIDTH);
      return Math.max(fewest, Math.min(slidesToShow, fit));
    },
    [slidesToShow, minSlidesOnMobile],
  );

  // Starts from the large-screen number, which is what the server renders:
  // reading the window's width for the first render gave phones markup that
  // didn't match the server's, and React threw the server's page away
  // ("Hydration failed"). The effect after useEmblaCarousel sets the real
  // number on mount.
  const [effectiveSlidesToShow, setEffectiveSlidesToShow] =
    useState(slidesToShow);

  useEffect(() => {
    if (usesListing && data.query) {
      const baseOptions = {
        metadata_fields: [
          'title',
          'description',
          'image_field',
          'image_scales',
          'preview_image_scales',
          'preview_image_field',
          'lead_image',
          'effective',
          'start',
          'remoteUrl',
          'Subject',
          ...(extraFields ? extraFields.split(',') : []),
        ],
      };

      let searchOptions;
      let searchTerm = '';

      if (typeof data.query === 'object' && data.query !== null) {
        if (data.query.query && Array.isArray(data.query.query)) {
          // Transform the Volto query widget's criteria array into flat searchContent params.
          // We do this generically so every criterion passes through regardless of index name.
          const transformedQuery = {};
          let pathPending = false;
          data.query.query.forEach((criterion) => {
            if (!criterion.i) return;
            if (
              criterion.i === 'path' &&
              criterion.o ===
                'plone.app.querystring.operation.string.absolutePath' &&
              typeof criterion.v === 'string'
            ) {
              const [uid, depthStr] = criterion.v.split('::');
              const resolvedPath = resolvedPaths[uid];
              if (!resolvedPath) {
                pathPending = true;
                return;
              }
              transformedQuery.path = resolvedPath;
              if (depthStr !== undefined) {
                transformedQuery['path.depth'] = parseInt(depthStr, 10);
              }
            } else {
              const keyMap = {
                portal_type: 'portal_type',
                Subject: 'Subject',
                review_state: 'review_state',
              };
              const key = keyMap[criterion.i] || criterion.i;
              transformedQuery[key] = criterion.v;
            }
          });
          if (pathPending) return; // don't dispatch until path is resolved
          if (data.query.sort_on) transformedQuery.sort_on = data.query.sort_on;
          if (data.query.sort_order)
            transformedQuery.sort_order = data.query.sort_order;
          if (data.query.limit)
            transformedQuery.b_size = parseInt(data.query.limit, 10);
          searchOptions = { ...transformedQuery, ...baseOptions };
        } else {
          // Query is already a flat object (e.g. set programmatically)
          searchOptions = { ...data.query, ...baseOptions };
          if (data.query.limit)
            searchOptions.b_size = parseInt(data.query.limit, 10);
        }
      } else if (typeof data.query === 'string') {
        searchTerm = data.query;
        searchOptions = baseOptions;
      } else {
        searchOptions = { ...baseOptions, query: data.query };
      }

      dispatch(searchContent(searchTerm, searchOptions, id));
    }
  }, [usesListing, data.query, resolvedPaths, dispatch, id, extraFields]);

  const carouselType = data.carouselType || 'default';

  const configOverrides = {
    default: { align: 'start', loop: data.loop ?? true },
    centered: { align: 'center', loop: true },
    peek: { align: 'start', loop: true },
    cards: { align: 'start', loop: false, containScroll: 'trimSnaps' },
  };

  const presetConfig = getPresetConfig(data.preset);
  const baseConfig = configOverrides[carouselType] || configOverrides.default;
  const config = { ...baseConfig, ...presetConfig };

  const [selectedIndex, setSelectedIndex] = useState(0);

  // Respect reduced motion: disable autoplay for users who have requested it
  // in their OS settings. The carousel still works — it just doesn't advance
  // automatically, removing the distraction and motion risk.
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const plugins =
    data.autoplay && !reducedMotion
      ? [
          Autoplay({
            delay: parseInt(data.autoplayDelay, 10) || 8000,
            stopOnInteraction: false,
            // Reviews are read, not glanced at: they wait while the pointer
            // is over them (and, as in every style, while focus is inside).
            stopOnMouseEnter: isReviews,
          }),
        ]
      : [];
  const [viewportRef, embla] = useEmblaCarousel(
    {
      ...config,
      loop: data.loop ?? true,
      // "Centre active card" was removed; saved carousels that had it on
      // now scroll like the others.
      align: 'start',
      slidesToScroll: effectiveSlidesToShow,
    },
    plugins,
  );
  const autoplayControl = useAutoplayToggle(embla);

  useEffect(() => {
    const viewport = embla?.rootNode();
    if (!viewport) return undefined;
    const measure = () =>
      setEffectiveSlidesToShow(calculateSlidesToShow(viewport.clientWidth));
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [embla, calculateSlidesToShow]);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setSelectedIndex(embla.selectedScrollSnap());
    onSelect(); // set initial selected index
    embla.on('select', onSelect);
    embla.on('reInit', onSelect);
    return () => {
      try {
        embla.off('select', onSelect);
      } catch (e) {}
      try {
        embla.off('reInit', onSelect);
      } catch (e) {}
    };
  }, [embla]);

  // Scroll back to start whenever active tag changes
  useEffect(() => {
    if (!embla) return;
    embla.reInit();
    embla.scrollTo(0, true);
    setSelectedIndex(0);
  }, [activeTag, embla]);

  const _displayMode = data.displayMode || data.mode || 'full';
  const isLogoMarquee = _displayMode === 'logo-marquee';
  // Logo height: a named size, or the custom height in pixels
  const logoHeight = sizeFromChoice(
    data.logoHeight,
    data.logoHeightCustom,
    48,
    16,
    240,
  );
  const variantClass = `type-${_displayMode}`;
  const isImageOnly = _displayMode === 'image-only';
  const isImageTopMode = _displayMode === 'image-top';
  // Only the text-overlay style paints the slide's picture as its background.
  const pictureIsBackground =
    !isImageOnly && !isImageTopMode && !isReviews && !siteStyle;

  // Solid buttons paint their background from --btn-color; without this the
  // text is hardcoded white in CSS and disappears against light colours
  // (e.g. a white swatch). Adds --btn-text so CSS can pick a readable
  // contrast colour per swatch, the same way slide/block backgrounds do.
  const withContrastText = (parsed) => {
    const colorVal = parsed?.style?.['--btn-color'];
    if (!colorVal) return parsed;
    return {
      ...parsed,
      style: {
        ...parsed.style,
        // The colour's own text colour from the dashboard.
        '--btn-text':
          parsed.style['--btn-foreground'] ||
          (isColorDark(colorVal) ? '#fff' : '#111'),
      },
    };
  };

  // Whether a slide shows its button: it needs a label, and the style must
  // show buttons at all.
  const showsButton = (slide) =>
    !!slide.buttonText?.trim() && !data.hideButtons && !isImageOnly;

  // With "Make entire card clickable", one real link per slide covers the
  // whole card (CSS: .embla__stretched-link::after): the button, or the
  // heading when there's no button, or the picture in Image only mode.
  // A review's one link is its name, so it needs a name to be clickable.
  // A site's style is clickable only if it offers the setting (siteStyles.js).
  const isClickable = (slide) =>
    !!data.clickableSlides &&
    (!siteStyle ||
      (siteStyle.cardFields || ['clickableSlides']).includes(
        'clickableSlides',
      )) &&
    !!getHref(slide.link) &&
    (!isReviews || !!trimmed(slide.heading));

  const renderLink = (slide) => {
    if (!showsButton(slide)) return null;
    const href = getHref(slide.link);
    const label = slide.buttonText.trim();
    // Listing-sourced slides use their own style/link toggle so query
    // results can look different from manually added slides.
    const styleValue = slide.isFromListing
      ? data.listingButtonStyle
      : data.slideButtonStyle;
    const isLinkStyle = slide.isFromListing
      ? !!data.listingButtonLinkStyle
      : !!data.slideButtonLinkStyle;
    const parsed = withContrastText(
      getButtonClasses(styleValue, 'embla__slide-btn'),
    );
    const className = [
      parsed.className,
      isLinkStyle ? 'embla__slide-btn--link' : '',
      isClickable(slide) ? 'embla__stretched-link' : '',
    ]
      .filter(Boolean)
      .join(' ');
    if (!href) {
      // Button text but no link: flagged for editors, hidden for visitors.
      return isEditMode ? (
        <span className={`${className} block__unfinished`} style={parsed.style}>
          <EditHint isEditMode as="span">
            {intl.formatMessage(shared.addLink)}
          </EditHint>
        </span>
      ) : null;
    }
    return (
      <UniversalLink href={href} className={className} style={parsed.style}>
        {label}
        {slide.buttonArrow && <SlideButtonArrow />}
      </UniversalLink>
    );
  };

  // Slide headings one level below the carousel's title, or below the
  // page's last heading when it has none (_shared/headingLevel.js).
  const titleLevel = siteTitleLevel(blockProps);
  const TitleTag = `h${titleLevel}`;
  const slideHeadingAttrs = levelAttrs(
    headingLevels(blockProps.properties, blockIdOf(blockProps), {
      designedTitle: titleLevel,
      designedItem: data.title ? titleLevel + 1 : 3,
      hasTitle: !!data.title,
    }).item,
    3,
  );
  const renderHeading = (slide) => {
    if (!slide.heading) return null;
    if (isClickable(slide) && !showsButton(slide)) {
      return (
        <h3 {...slideHeadingAttrs}>
          <UniversalLink
            href={getHref(slide.link)}
            className="embla__stretched-link"
          >
            {slide.heading}
          </UniversalLink>
        </h3>
      );
    }
    return <h3 {...slideHeadingAttrs}>{slide.heading}</h3>;
  };

  // Reviews style: a quotation with its source. The picture is decorative
  // (the name beside it says who it is); the stars are one image with a text
  // alternative; the name is the review's one link when it has a link.
  const renderReview = (slide) => {
    if (!hasReviewContent(slide)) {
      // Visitors never get here: empty reviews are left out for them (see
      // getSlides).
      return (
        <div className="review review--empty block__unfinished">
          <EditHint isEditMode={isEditMode}>
            {intl.formatMessage(messages.addReview)}
          </EditHint>
        </div>
      );
    }
    const rating = ratingOf(slide);
    const name = trimmed(slide.heading);
    const text = trimmed(slide.content);
    const organisation = trimmed(slide.organisation);
    const href = getHref(slide.link);
    const picture = imageFor(slide, REVIEW_PICTURE_SIZE);
    return (
      <figure className="review">
        {picture ? (
          <img
            className="review__picture"
            src={picture}
            alt=""
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        ) : null}
        {rating > 0 && (
          <div
            className="review__stars"
            role="img"
            aria-label={intl.formatMessage(messages.rated, { number: rating })}
          >
            {REVIEW_STARS.map((star) => (
              <Star
                key={star}
                className={
                  star <= rating ? 'review__star is-filled' : 'review__star'
                }
                size={20}
                fill={star <= rating ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            ))}
          </div>
        )}
        {text ? (
          <blockquote className="review__text">
            <p>{text}</p>
          </blockquote>
        ) : null}
        {(name || organisation) && (
          <figcaption className="review__source">
            {name && href ? (
              <UniversalLink
                href={href}
                className={`review__name ${isClickable(slide) ? 'embla__stretched-link' : ''}`.trim()}
              >
                {name}
              </UniversalLink>
            ) : name ? (
              <span className="review__name">{name}</span>
            ) : null}
            {organisation ? (
              <span className="review__organisation">{organisation}</span>
            ) : null}
          </figcaption>
        )}
        <EditHint
          isEditMode={isEditMode && !!href && !name}
          tone="warning"
          live
        >
          {intl.formatMessage(messages.reviewLinkNeedsName)}
        </EditHint>
      </figure>
    );
  };

  // Logo marquee only wants deliberate links, not getHref's normal fallback
  // to an item's own page. For listing-sourced slides that means: clickable
  // only when the query result is itself a Link item (remoteUrl set) — a
  // plain queried Image stays a static, non-clickable logo. Manual slides
  // keep ordinary getHref resolution since the editor explicitly chose that
  // link via the slide's own "Link" field.
  const getMarqueeHref = (slide) => {
    if (slide.isFromListing) {
      const item = slide.link;
      return item?.['@type'] === 'Link' && item.remoteUrl ? getHref(item) : '';
    }
    return getHref(slide.link);
  };

  // Block background image — same pattern as HeroBlock's image-bg layer.
  const blockBgImage = Array.isArray(data.backgroundImage)
    ? data.backgroundImage[0]
    : data.backgroundImage;
  const blockImageUrl = blockBgImage?.['@id']
    ? `${blockBgImage['@id']}/@@images/image`
    : '';

  const heightClass = data.equalHeight ? 'equal-height' : '';
  const modeClass = data.mode ? `mode-${data.mode}` : '';
  const colorClass = colorToClass(data.backgroundColor);
  // Text and dot colour follow the background colour. Only over a
  // background image (which can't be judged automatically) does the editor
  // choose, defaulting to light text.
  const hasBgColor =
    !!data.backgroundColor && data.backgroundColor !== 'transparent';
  const tone = blockImageUrl
    ? data.textTone === 'dark'
      ? 'dark'
      : 'light'
    : hasBgColor && isColorDark(data.backgroundColor)
      ? 'light'
      : 'dark';
  const toneClass = `tone-${tone}`;
  const slideBg = data.slideBackgroundColor;
  const slideToneClass =
    slideBg && slideBg !== 'transparent'
      ? isColorDark(slideBg)
        ? 'slide-bg-dark'
        : 'slide-bg-light'
      : '';
  // Anchor for same-page links (unchanged format): the heading's slug plus
  // the block id's first 6 characters, or embla-<id> without a heading.
  const blockId = blockAnchorId(data.title, id, 'embla');
  // Separate stable ID for the heading element, used by aria-labelledby.
  const headingId = data.title ? `embla-heading-${id || 'block'}` : undefined;

  // The logo strip scrolls only when the logos don't all fit; otherwise it's
  // a still row. Measured in the browser (the server renders the still row),
  // and again whenever the strip is resized.
  const marqueeRef = React.useRef(null);
  // The visitor stopped the moving logos (WCAG 2.2.2).
  const [marqueeStopped, setMarqueeStopped] = useState(false);
  const marqueeTrackRef = React.useRef(null);
  const measureMarqueeRef = React.useRef(() => {});
  const [marqueeOverflows, setMarqueeOverflows] = useState(false);
  useEffect(() => {
    if (!isLogoMarquee) return undefined;
    const container = marqueeRef.current;
    const track = marqueeTrackRef.current;
    if (!container || !track) return undefined;
    const measure = () => {
      // Add up one set of logos at their own width. The track's width can't
      // be used: the still row wraps to fit the strip, so it never looked
      // wider than the strip and the logos never started scrolling. While
      // scrolling, the track holds two copies of the logos.
      const items = Array.from(track.children);
      const count = marqueeOverflows ? items.length / 2 : items.length;
      const gap = parseFloat(window.getComputedStyle(track).columnGap) || 0;
      let logosWidth = gap * Math.max(count - 1, 0);
      for (let i = 0; i < count; i += 1) {
        logosWidth += items[i].getBoundingClientRect().width;
      }
      setMarqueeOverflows(logosWidth > container.clientWidth + 1);
    };
    // Logos have no width until their picture loads: measure again then.
    measureMarqueeRef.current = measure;
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => observer.disconnect();
  }, [
    isLogoMarquee,
    slides.length,
    logoHeight,
    data.logoGap,
    data.logoPadding,
    marqueeOverflows,
  ]); // eslint-disable-line react-hooks/exhaustive-deps
  const isMarqueeStatic = isLogoMarquee && !marqueeOverflows;

  // No arrows when every slide is already in view.
  const showArrows =
    data.hideArrows !== true &&
    slides.length > effectiveSlidesToShow &&
    !isLogoMarquee;
  const showDots =
    data.hideDots !== true && slides.length > 0 && !isLogoMarquee;

  // Arrow position and "more" button position are independent — either can
  // sit at the top (beside the heading) or below the carousel.
  // 'bottom' is the stored value for arrows on each side of the carousel
  // (its old label said "below"); 'below' is a row under the carousel.
  // On phones the arrows always sit in a row below the carousel, whatever
  // the setting: the row below is always rendered and the CSS shows it on
  // phones and hides the other positions (carousel-base.css).
  const arrowsAtTop = showArrows && data.arrowPosition === 'top';
  const arrowsBelow = showArrows && data.arrowPosition === 'below';
  const arrowPlacement = arrowsAtTop ? 'top' : arrowsBelow ? 'below' : 'sides';
  // The "More" button needs text and a link; with text only, editors see it
  // flagged and visitors don't see it.
  const headerLinkHref = getHref(data.headerLinkUrl);
  const hasMoreButton =
    !!data.headerLinkText && (!!headerLinkHref || isEditMode);
  const buttonAtTop =
    hasMoreButton && (data.moreButtonPosition || 'top') === 'top';
  const buttonAtBottom = hasMoreButton && data.moreButtonPosition === 'bottom';

  const arrowStyleParsed = withContrastText(
    getButtonClasses(
      data.arrowStyle === 'default' ? '' : data.arrowStyle,
      'embla__arrow',
    ),
  );
  const linkStyleParsed = withContrastText(
    getButtonClasses(data.headerLinkStyle, 'embla__header-link'),
  );

  const pageCount = Math.ceil(slides.length / effectiveSlidesToShow);

  const moreButton = headerLinkHref ? (
    <UniversalLink
      href={headerLinkHref}
      className={linkStyleParsed.className}
      style={linkStyleParsed.style}
    >
      {/* In its own element so the "Standard" look can recolour the words
          on hover (carousel-base.css). */}
      <span>{data.headerLinkText}</span>
    </UniversalLink>
  ) : (
    <span
      className={`${linkStyleParsed.className} block__unfinished`}
      style={linkStyleParsed.style}
    >
      <EditHint isEditMode={isEditMode} as="span">
        {intl.formatMessage(shared.addLink)}
      </EditHint>
    </span>
  );

  // Filter buttons whose tag matches nothing: editors are told why the
  // button is missing; visitors just don't see it.
  const unmatchedTags = parsedFilterTags.filter(
    (tag) => !tagsWithSlides.includes(tag),
  );

  // Volto's own classes for the block (VLT's spacing between neighbouring
  // blocks reads them) come first, then the block's modifiers.
  const wrapperClassName = cx(
    blockProps.className,
    `type-${_displayMode}`,
    `align-${data.alignment || 'left'}`,
    toneClass,
  );
  // Picture shape (image-only and image-above-content styles): a stored
  // "16:9" becomes the CSS aspect-ratio "16 / 9".
  const imageRatio =
    (isImageOnly || isImageTopMode) &&
    /^\d+:\d+$/.test(data.imageAspectRatio || '')
      ? data.imageAspectRatio.replace(':', ' / ')
      : '';

  const sectionProps = {
    id: blockId,
    className: `embla ${heightClass} ${data.isFullWidth ? 'full-width' : ''} ${imageRatio ? 'has-image-ratio' : ''} align-${data.alignment || 'left'} ${modeClass} ${variantClass} ${toneClass} ${colorClass} ${blockImageUrl ? 'has-bg-image' : ''} ${paddingClasses('embla', data).join(' ')} ${data.outerClassName || ''}`,
    style: {
      ...(imageRatio ? { '--slide-image-ratio': imageRatio } : {}),
      backgroundColor: data.backgroundColor || 'transparent',
      // Text follows the background colour (unless there's an image).
      ...(!blockImageUrl ? getColorTextStyle(data.backgroundColor) : {}),
      ...(blockImageUrl
        ? {
            backgroundImage: `url(${blockImageUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }
        : {}),
    },
    ...(headingId ? { 'aria-labelledby': headingId } : {}),
  };

  // ── No slides: still loading, or nothing to show ──────────────────────
  const queryLoading =
    !!usesListing &&
    !!data.query &&
    (!searchResults || searchResults.loading) &&
    !searchResults?.items?.length;
  if (allSlides.length === 0) {
    if (!queryLoading && !isEditMode) return null;
    const heading = (
      <>
        {data.title ? (
          <TitleTag className="embla__title" id={headingId}>
            {data.title}
          </TitleTag>
        ) : null}
        {data.description ? (
          <p className="embla__description">{data.description}</p>
        ) : null}
      </>
    );
    return (
      <BlockWrapper {...blockProps} className={wrapperClassName}>
        <section {...sectionProps} aria-busy={queryLoading || undefined}>
          <div className="embla__inner">
            {heading}
            {queryLoading ? (
              <div
                className="block-skeleton"
                aria-hidden="true"
                style={{
                  '--block-skeleton-cols': isLogoMarquee
                    ? 6
                    : effectiveSlidesToShow,
                  '--block-skeleton-height': isLogoMarquee ? '48px' : '220px',
                }}
              >
                {Array.from({
                  length: isLogoMarquee ? 6 : effectiveSlidesToShow,
                }).map((_, i) => (
                  <div className="block-skeleton__tile" key={i} />
                ))}
              </div>
            ) : (
              <BlockPlaceholder
                blockClass="embla"
                prompt={intl.formatMessage(
                  isReviews
                    ? messages.emptyReviews
                    : usesListing
                      ? messages.emptyQuery
                      : messages.emptyManual,
                )}
              />
            )}
          </div>
        </section>
      </BlockWrapper>
    );
  }

  return (
    <BlockWrapper {...blockProps} className={wrapperClassName}>
      {/* section + aria-labelledby gives screen reader users a named landmark
        they can navigate to directly. Only applied when a heading is present. */}
      <section {...sectionProps}>
        <div className="embla__inner">
          {/* Logo marquee */}
          {isLogoMarquee ? (
            <>
              {data.title ? (
                <TitleTag className="embla__title" id={headingId}>
                  {data.title}
                </TitleTag>
              ) : null}
              {data.description ? (
                <p className="embla__description">{data.description}</p>
              ) : null}
              <div
                ref={marqueeRef}
                className={`logo-marquee ${isMarqueeStatic ? `static align-${data.logoAlignment || 'center'}` : ''} ${!isMarqueeStatic && data.pauseOnHover ? 'pause-on-hover' : ''} ${marqueeStopped ? 'is-stopped' : ''} ${slideToneClass}`}
                style={{
                  '--marquee-duration': `${parseInt(data.marqueeSpeed, 10) || 20}s`,
                  '--logo-height': `${logoHeight}px`,
                  '--logo-gap': `${parseInt(data.logoGap, 10) || 32}px`,
                  '--logo-pad': `${parseInt(data.logoPadding, 10) || 8}px`,
                  backgroundColor:
                    data.slideBackgroundColor &&
                    data.slideBackgroundColor !== 'transparent'
                      ? data.slideBackgroundColor
                      : undefined,
                }}
              >
                <div className="logo-marquee__track" ref={marqueeTrackRef}>
                  {(isMarqueeStatic ? slides : [...slides, ...slides]).map(
                    (slide, i) => {
                      const src = imageFor(slide, logoHeight);
                      if (!src) return null;
                      const alt =
                        slide.heading || intl.formatMessage(messages.logoAlt);
                      const href = getMarqueeHref(slide);
                      // Marquee has no "card" fieldset (and so no clickableSlides
                      // toggle) exposed in the sidebar — a logo is clickable
                      // simply because it has a link, per the fieldset help text.
                      const clickable = href && href !== '#';
                      const img = (
                        <img
                          className="logo-marquee__img"
                          src={src}
                          alt={alt}
                          onLoad={() => measureMarqueeRef.current()}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      );
                      // The second copy only makes the loop seamless: screen
                      // readers and the keyboard get each logo once.
                      const copy = i >= slides.length;
                      return (
                        <div
                          className="logo-marquee__item"
                          key={`r-${i}`}
                          aria-hidden={copy || undefined}
                        >
                          {clickable ? (
                            <a
                              href={href}
                              className="logo-marquee__link"
                              target="_blank"
                              rel="noopener noreferrer"
                              tabIndex={copy ? -1 : undefined}
                            >
                              {img}
                            </a>
                          ) : (
                            img
                          )}
                        </div>
                      );
                    },
                  )}
                </div>
              </div>
              {!isMarqueeStatic && !reducedMotion && slides.length > 0 && (
                <div className="juizi-autoplay-row">
                  <AutoplayToggle
                    available
                    playing={!marqueeStopped}
                    toggle={() => setMarqueeStopped((v) => !v)}
                  />
                </div>
              )}
              {isMarqueeStatic && slides.length > 0 && (
                <EditHint isEditMode={isEditMode}>
                  {intl.formatMessage(messages.logosFit)}
                </EditHint>
              )}
              {!isMarqueeStatic && reducedMotion && (
                <EditHint isEditMode={isEditMode}>
                  {intl.formatMessage(messages.reducedMotion)}
                </EditHint>
              )}
            </>
          ) : (
            <>
              {/* Header row — title/description left, arrows and/or button right
                whenever either is set to the "top" position. Arrow position
                and button position are independent of each other. */}
              {(data.title ||
                data.description ||
                arrowsAtTop ||
                buttonAtTop) && (
                <div
                  className={`embla__header ${arrowsAtTop || buttonAtTop ? 'embla__header--has-controls' : ''}`}
                >
                  <div className="embla__header-top">
                    {data.title ? (
                      // id ties this heading to the section aria-labelledby
                      <TitleTag className="embla__title" id={headingId}>
                        {data.title}
                      </TitleTag>
                    ) : null}
                    {((arrowsAtTop && slides.length > 1) || buttonAtTop) && (
                      <div className="embla__header-controls embla__header-controls--desktop">
                        {arrowsAtTop && (
                          <button
                            className={`embla__prev ${arrowStyleParsed.className}`}
                            style={arrowStyleParsed.style}
                            aria-label={intl.formatMessage(
                              shared.previousSlide,
                            )}
                            onClick={() => embla && embla.scrollPrev()}
                          >
                            <NavArrowIcon direction="left" />
                          </button>
                        )}
                        {buttonAtTop && moreButton}
                        {arrowsAtTop && (
                          <button
                            className={`embla__next ${arrowStyleParsed.className}`}
                            style={arrowStyleParsed.style}
                            aria-label={intl.formatMessage(shared.nextSlide)}
                            onClick={() => embla && embla.scrollNext()}
                          >
                            <NavArrowIcon direction="right" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  {data.description ? (
                    <p className="embla__description">{data.description}</p>
                  ) : null}
                  {/* Phones: only the "More" button stays up here; the
                    arrows are in the row below the carousel. */}
                  {buttonAtTop && (
                    <div className="embla__header-controls embla__header-controls--mobile">
                      {moreButton}
                    </div>
                  )}
                </div>
              )}

              {/* Title/description standalone when no top controls */}
              {!arrowsAtTop && !buttonAtTop && !data.title && !data.description
                ? null
                : null}

              {/* Tag filter tabs */}
              {tagsWithSlides.length > 0 && (
                // Buttons that filter the slides below (not tabs: there are
                // no tab panels), each saying whether it's the one on.
                <div
                  className="embla__filter-tabs"
                  role="group"
                  aria-label={intl.formatMessage(messages.filterLabel)}
                >
                  <button
                    type="button"
                    aria-pressed={activeTag === 'all'}
                    className={`embla__filter-tab ${activeTag === 'all' ? 'is-active' : ''}`}
                    onClick={() => setActiveTag('all')}
                  >
                    {intl.formatMessage(shared.all)}
                  </button>
                  {tagsWithSlides.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={activeTag === tag}
                      className={`embla__filter-tab ${activeTag === tag ? 'is-active' : ''}`}
                      onClick={() => setActiveTag(tag)}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              )}
              {/* Phones: the same filter as a dropdown (the tabs are hidden
                there, see carousel-base.css). */}
              {tagsWithSlides.length > 0 && (
                <div className="embla__filter-select">
                  <label htmlFor={`${id}-filter`}>
                    {intl.formatMessage(messages.show)}
                  </label>
                  <select
                    id={`${id}-filter`}
                    value={activeTag}
                    onChange={(e) => setActiveTag(e.target.value)}
                  >
                    <option value="all">
                      {intl.formatMessage(shared.all)}
                    </option>
                    {tagsWithSlides.map((tag) => (
                      <option key={tag} value={tag}>
                        {tag}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {unmatchedTags.map((tag) => (
                <EditHint key={tag} isEditMode={isEditMode}>
                  {intl.formatMessage(messages.noTagResults, { tag })}
                </EditHint>
              ))}
              <div className="embla__viewport" ref={viewportRef}>
                <div className="embla__container">
                  {slides.map((slide, index) => {
                    const imageUrl = imageFor(slide);
                    const href = getHref(slide.link);
                    const clickable = isClickable(slide);

                    return (
                      <div
                        className="embla__slide"
                        key={index}
                        style={{ flex: `0 0 ${100 / effectiveSlidesToShow}%` }}
                        role="group"
                        aria-roledescription={intl.formatMessage(shared.slide)}
                        aria-label={intl.formatMessage(shared.slideOfTotal, {
                          number: index + 1,
                          total: slides.length,
                        })}
                      >
                        <div className="slide__content">
                          <div
                            className={`carousel-slide-inner ${clickable ? 'clickable' : ''} ${isImageOnly ? 'image-only' : ''} ${isImageTopMode ? 'image-top' : ''} ${isReviews ? 'reviews' : ''} ${siteStyle ? 'site-style' : ''} ${slide.isFromListing ? 'listing-slide' : 'manual-slide'} ${pictureIsBackground && !imageUrl ? 'no-image' : ''} ${slideToneClass}`}
                            style={{
                              backgroundImage:
                                pictureIsBackground && imageUrl
                                  ? `url(${imageUrl})`
                                  : 'none',
                              '--slide-bg':
                                data.slideBackgroundColor &&
                                data.slideBackgroundColor !== 'transparent'
                                  ? data.slideBackgroundColor
                                  : undefined,
                            }}
                          >
                            {siteStyle ? (
                              <siteStyle.component
                                slide={slide}
                                item={slide.isFromListing ? slide.link : null}
                                data={data}
                                clickable={clickable}
                                isEditMode={isEditMode}
                              />
                            ) : isImageOnly ? (
                              imageUrl ? (
                                clickable ? (
                                  // The picture is the slide's one link; its
                                  // alt text (the heading) names the link.
                                  <UniversalLink
                                    href={href}
                                    className="embla__stretched-link"
                                  >
                                    <img
                                      src={imageUrl}
                                      alt={slide.heading || ''}
                                      onError={(e) => {
                                        e.target.style.display = 'none';
                                      }}
                                    />
                                  </UniversalLink>
                                ) : (
                                  <img
                                    src={imageUrl}
                                    alt={slide.heading || ''}
                                    onError={(e) => {
                                      e.target.style.display = 'none';
                                    }}
                                  />
                                )
                              ) : (
                                // Visitors never get here: picture-less slides
                                // are left out for them (see getSlides).
                                <div className="image-placeholder block__unfinished">
                                  <EditHint isEditMode={isEditMode}>
                                    {intl.formatMessage(messages.addPicture)}
                                  </EditHint>
                                </div>
                              )
                            ) : isImageTopMode ? (
                              <div
                                className={`card card-image-top ${imageUrl && !data.hideCardImage ? '' : 'no-image'}`}
                              >
                                {imageUrl && !data.hideCardImage ? (
                                  <div className="card-media">
                                    <img
                                      src={imageUrl}
                                      alt={slide.heading || ''}
                                      onError={(e) => {
                                        e.target.style.display = 'none';
                                      }}
                                    />
                                  </div>
                                ) : null}
                                <div className="card-content">
                                  {renderHeading(slide)}
                                  {renderDate(slide)}
                                  {!data.hideDescription && (
                                    <p>{slide.content}</p>
                                  )}
                                  {renderLink(slide)}
                                </div>
                              </div>
                            ) : isReviews ? (
                              renderReview(slide)
                            ) : (
                              <div className="slide__body">
                                {renderHeading(slide)}
                                {renderDate(slide)}
                                {!data.hideDescription && (
                                  <p>{slide.content}</p>
                                )}
                                {renderLink(slide)}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Arrows on the sides or below; with arrows at the top this
                row is only shown on phones (display: none elsewhere, so
                screen readers don't meet the arrows twice). */}
              {showArrows && slides.length > 1 && (
                <div
                  className={`embla__controls embla__controls--${arrowPlacement}`}
                >
                  <div className="embla__controls__buttons">
                    <button
                      className={`embla__prev ${arrowStyleParsed.className}`}
                      style={arrowStyleParsed.style}
                      aria-label={intl.formatMessage(shared.previousSlide)}
                      onClick={() => embla && embla.scrollPrev()}
                    >
                      <NavArrowIcon direction="left" />
                    </button>
                    <button
                      className={`embla__next ${arrowStyleParsed.className}`}
                      style={arrowStyleParsed.style}
                      aria-label={intl.formatMessage(shared.nextSlide)}
                      onClick={() => embla && embla.scrollNext()}
                    >
                      <NavArrowIcon direction="right" />
                    </button>
                  </div>
                </div>
              )}

              {showDots && pageCount > 1 && (
                <div
                  className="embla__nav"
                  role="group"
                  aria-label={intl.formatMessage(shared.slideNavigation)}
                >
                  <AutoplayToggle {...autoplayControl} />
                  {Array.from({ length: pageCount }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={intl.formatMessage(shared.goToSlide, {
                        number: i + 1,
                      })}
                      aria-current={i === selectedIndex ? 'true' : undefined}
                      onClick={() => embla && embla.scrollTo(i)}
                      className={`embla__dot ${i === selectedIndex ? 'is-selected' : ''}`}
                    />
                  ))}
                </div>
              )}

              {!(showDots && pageCount > 1) && autoplayControl.available && (
                <div className="juizi-autoplay-row">
                  <AutoplayToggle {...autoplayControl} />
                </div>
              )}

              {/* "More" button below the carousel (and its dots) when positioned
                at the bottom — aligned independently via moreButtonAlign. */}
              {buttonAtBottom && (
                <div
                  className={`embla__more-button-row align-${data.moreButtonAlign || 'center'}`}
                >
                  {moreButton}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </BlockWrapper>
  );
};

// The start screen lists the styles in the same order as the dropdown.
const STYLES = [
  [messages.modeFull, messages.startFull],
  [messages.modeImageOnly, messages.startImageOnly],
  [messages.modeImageTop, messages.startImageTop],
  [messages.modeReviews, messages.startReviews],
  [messages.modeLogo, messages.startLogo],
];

const CarouselPlaceholder = () => {
  const intl = useIntl();
  return (
    <BlockPlaceholder
      blockClass="embla"
      prompt={intl.formatMessage(shared.selectStylePrompt)}
      modes={STYLES.map(([name, description]) => ({
        name: intl.formatMessage(name),
        description: intl.formatMessage(description),
      }))}
    />
  );
};

const WrappedEmblaCarousel = (props) => {
  const { data } = props;
  // Don't mount EmblaCarousel (and its hooks) until a style is selected:
  // this outer wrapper is hook-free. The start screen shows only in the
  // editor; visitors see nothing.
  const isEditMode = isEditing(props);
  if (!data?.displayMode) {
    if (!isEditMode) return null;
    return (
      <BlockWrapper {...props}>
        <CarouselPlaceholder />
      </BlockWrapper>
    );
  }
  return (
    <BlockErrorBoundary
      blockClass="embla"
      isEditMode={isEditMode}
      resetKey={JSON.stringify(data)}
    >
      <EmblaCarousel
        {...props}
        id={props.id || props.block}
        isEditMode={isEditMode}
      />
    </BlockErrorBoundary>
  );
};

export default WrappedEmblaCarousel;
