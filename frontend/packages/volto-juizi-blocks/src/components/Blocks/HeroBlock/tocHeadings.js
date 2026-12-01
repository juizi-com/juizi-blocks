/**
 * Which headings on a page become the Hero's TOC buttons.
 *
 * Only section headings: the ones an editor types as text, and each block's
 * own title. Never the titles of the things a block shows (carousel slides,
 * news items in a listing, cards in a content row, accordion panels): a
 * page with a news carousel would otherwise get a button per news item.
 *
 * Works from the rendered page (view and edit mode alike), without knowing
 * any block's schema:
 * - a heading outside any block, or in a text block (slate, text, heading),
 *   counts;
 * - listing, search and teaser blocks show other content's titles, so only
 *   their headline (`.headline`) counts;
 * - in any other block, only its first heading counts (the block's title),
 *   and not if it sits in a repeated item (a slide, card or list entry: an
 *   element with an identical sibling that has the same kind of heading);
 * - hidden headings (collapsed panels, `hidden`, `aria-hidden`) and anything
 *   marked `data-no-toc` never count. A block can mark its own sub-headings
 *   `data-no-toc` (e.g. a map's "All places" list);
 * - a block an editor has left out ("Leave out of the page header’s
 *   buttons") never counts: it renders a hidden LEFT_OUT_MARKER as its own
 *   last child (_shared/BlockWrapper), and no heading beside that marker
 *   counts.
 */

const TEXT_BLOCKS = ['slate', 'text', 'heading'];
const ITEM_BLOCKS = ['listing', 'search', 'teaser'];
const ANY_HEADING = 'h1, h2, h3, h4, h5, h6';

// The hidden element a left-out block renders as its own last child.
export const LEFT_OUT_MARKER = 'data-juizi-leave-out';
const LEFT_OUT = '[data-no-toc], [hidden], [aria-hidden="true"], [inert]';

// In a left-out block: some element around the heading (the block's own
// root) has the marker as a direct child.
export const inLeftOutBlock = (heading) => {
  for (let a = heading.parentElement; a; a = a.parentElement) {
    if (a.querySelector(`:scope > [${LEFT_OUT_MARKER}]`)) return true;
  }
  return false;
};

const hasClass = (el, names) => names.some((n) => el.classList.contains(n));

// Inside a slide, card or list entry: some element between the heading and
// its block is an <li>, or has a twin beside it (same tag and classes)
// holding the same level of heading.
export const inRepeatedItem = (heading, block) => {
  for (let a = heading.parentElement; a && a !== block; a = a.parentElement) {
    if (a.tagName === 'LI') return true;
    const parent = a.parentElement;
    if (!parent) break;
    const twin = Array.from(parent.children).some(
      (c) =>
        c !== a &&
        c.tagName === a.tagName &&
        c.className === a.className &&
        c.querySelector(heading.tagName),
    );
    if (twin) return true;
  }
  return false;
};

export const isSectionHeading = (heading) => {
  if (heading.closest(LEFT_OUT) || inLeftOutBlock(heading)) return false;
  const block = heading.closest('.block');
  if (!block || hasClass(block, TEXT_BLOCKS)) return true;
  if (hasClass(block, ITEM_BLOCKS))
    return heading.classList.contains('headline');
  if (inRepeatedItem(heading, block)) return false;
  return block.querySelector(ANY_HEADING) === heading;
};

/**
 * The small text above a section heading's title (the block's own
 * preheader), for the hero's "Text above the titles" button labels. Only a
 * block's own: never an item's (a card's), and never in a text block, where
 * a typed heading has none. null when there isn't one, so the button keeps
 * the title.
 */
const PREHEADER = '.juizi-preheader:not(.juizi-preheader--item)';
export const sectionPreheader = (heading) => {
  const block = heading.closest('.block');
  if (!block || hasClass(block, TEXT_BLOCKS)) return null;
  const preheader = Array.from(block.querySelectorAll(PREHEADER)).find(
    (el) => el.closest('.block') === block && !inRepeatedItem(el, block),
  );
  return preheader || null;
};

// The whole page's blocks: Volto's view (`#page-document`) and its edit and
// add forms. Searching from here, not from the hero's nearest container,
// matters because VLT wraps runs of blocks in a `.blocks-group-wrapper` per
// background colour in view mode only: stopping at the hero's own group
// found only the headings that happened to share its background, so a page
// showed every TOC button in edit and only some once saved.
const LAYOUT_ROOTS = '#page-document, #page-edit, #page-add';
const MAX_HOPS = 6;

/**
 * The element whose headings become the hero's TOC.
 *
 * The page's blocks layout when Volto's own container is there. Otherwise
 * (a custom view without it) climb from the hero to the first ancestor that
 * holds another section heading, as before; `document.body` as the last
 * resort.
 */
export const tocContainer = (selfEl, hasOtherHeading) => {
  const root = selfEl.closest(LAYOUT_ROOTS);
  if (root) return root;
  let container = selfEl.parentElement;
  let hops = 0;
  while (container && hops < MAX_HOPS && !hasOtherHeading(container)) {
    container = container.parentElement;
    hops += 1;
  }
  return container || document.body;
};
