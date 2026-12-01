# Hero block (`juiziHero`)

A page header or a themed content band, in one block. It replaces the older `customHero` and `buttonRow` blocks and plone.org's copy of this block (`hero`), which the legacy content transform converts as pages load (`src/legacy/`, keeping their original data under `legacyData`; see `COMPATIBILITY.md`).

Shared parts (dashboard, colours and buttons, shared styling and tokens, links, the block toolkit and the conventions every block follows) are in the repository's root `README.md`.

## Display styles

The editor chooses one first:

- **Hero** — a full-width page header with background image or video, the page title and description, breadcrumbs, logo, and buttons or buttons to each heading on the page.
- **Section** — a themed content band inside the page with its own heading, description, a solid background colour (or image) and buttons.

## Registration

Listed in `src/blocks/index.ts` (`view: HeroView`, `edit: HeroEdit`, `juiziSchema: HeroSchema`). The Edit is the shared `makeBlockEdit`; this block's own logic (first-choice defaults, side-image seeding, button labels) is in `index.js`.

## First choice

On the first choice, `index.js` seeds defaults (never overwriting data):

- **Hero** → uses the page title and description; primary page heading on.
- **Section** → its own heading: "Use page title" and "Use page description" off, so the Title and Description fields show straight away. Until a heading is typed, the canvas shows "Add a heading in the sidebar." (editors only).

Saved Section bands without `usePageTitle` keep showing the page title (unset still means "use it"), so live pages don't change.

## Sidebar

| Panel | Fields |
|---|---|
| Options | Display style |
| Content | Use page title → Title, Use page description → Description, Text above the title, Show publication date, Show event details, Logo (Hero only), Show breadcrumbs |
| Background | Hero: Use page preview image, image, video, position, overlay. Section: colour, image, position, overlay |
| Side image | Image, and once set: alt text, image side (right / left), vertical alignment, on mobile |
| Buttons | Buttons display, then buttons (or heading options), Use smaller buttons |
| Layout | Text alignment, side-by-side, top/bottom padding (shared padding scale), full width |
| Advanced | Primary page heading, hide title visually, extra style name |

## Text above the title: publication date / event details

Two switches under Content can fill the "Text above the title" line:

- `showPublicationDate` — for news items: the item's `effective` date, e.g. "15 January 2024".
- `showEventDetails` — for Event items: `start`/`end` and `location`, e.g. "13 - 14 Nov 2024 | Cape Town" or "13 Nov - 25 Dec 2024 | Cape Town". A single date when there's no end date, it's open-ended, or it starts and ends the same day. The location only when the item has one.

Both work in every mode and do nothing on an item without the underlying field. A typed preheader always wins; with both switches on, event details win.

## Buttons

| Buttons display | Behaviour |
|---|---|
| `buttons` | Per-button label, link, new tab (`openInNewTab`), style and arrow |
| `list` | The same buttons as inline links separated by vertical bars |
| `toc` | "Buttons to each heading on this page": generated from the page's main headings and sub-headings (H2/H3), styled by `tocButtonStyle` |

- A button with no label uses its linked page's title (`autoFillButtonLabels` in `index.js`).
- A button without a link (or any text) is never shown to visitors. Editors see it flagged ("Add a link" / "Add a label", dashed outline) **only while the Hero has nothing else in it** (no heading, text or finished button): otherwise the prompt read as a request to add something the editor may not want.
- **Open in a new tab** (`openInNewTab`) opens the link in a new tab. A linked file opens through Plone's `@@display-file` view instead of `@@download`, so a PDF shows in the browser; files a browser can't show (spreadsheets) still download.
- **Text only** (`text__<colour>`, offered on the buttons, not on TOC buttons) shows the label in the colour, underlined, with no box: for a second, quieter link beside a solid button. The arrow switch works with it as with the other styles.
- **Use smaller buttons** adds the shared `btn-small` size (`config/buttons.scss`) to every button, including TOC buttons.
- TOC buttons take their label from the heading text, so headings need to be descriptive; a heading like "Overview" used twice gives two identical buttons.
- **Button text** (`tocLabels`): "Section titles" (default, and what blocks saved before the field show) or "Text above the titles" (`preheader`). With the second, each button's label is the section's own preheader (`sectionPreheader` in `tocHeadings.js`: the block's `.juizi-preheader`, never a card's `--item` one or a nested block's); the link is the same. Typed headings and sections without a preheader keep their title. For pages whose section titles are long sentences.
- **Leaving a section out:** every Juizi block with a title (all but Redirect and Print button) has "Leave out of the page header’s buttons" (`leaveOutOfHeaderButtons`) at the end of Advanced. It is added once at registration (`config/headerButtons.js`), not in each schema, so new blocks get it too. Ticked, `_shared/BlockWrapper` adds a hidden `data-juizi-leave-out` element as the block's last child (view and edit), and the TOC skips any heading beside it (`inLeftOutBlock`). Not a class through Volto's style class extenders: VLT replaces that list when it loads after juizi-blocks, so it depended on the site's add-on order. Not beside the view either: Volto adds no element around a block, so a marker there would leave out the neighbouring blocks too. Blocks from other add-ons can render the same marker, or use `data-no-toc` on their own root.
- **Which headings make buttons** (`tocHeadings.js`): headings typed as text, and each block's own title. Never the titles of what a block shows: carousel slides (a news carousel's stories), cards in a content row, items in a listing or search block (only its headline), teasers, list entries. In any other block, only its first heading counts. Hidden headings and anything marked `data-no-toc` are skipped; a block can mark its own sub-headings that way (juizi.maps does for its "All places" list). Before, only listing and search results were skipped, so with H3 switched on a news carousel added a button per story.

## Background

**Hero style:** image or video at `z-index: 0`, an overlay at `z-index: 1` (the one intentional inline colour: `overlayStyle` is an id from the overlay list, `config/gradients.ts`, drawn as an inline `background`). Built-in overlays: Gradient (default), None, Black/White/Brand colour at 30/50/70%; a site can replace the list (see the root README). Text is white over an image or video (`hero-block--has-bg`). The gradient gives roughly 3:1 where text usually sits, depending on the image; a 50% or 70% black overlay is safer. Background video is Hero-only; background image works in both styles.

**Section style:** `backgroundColor` from the colour list, applied inline with its text colour, plus `.bg-dark` / `.bg-light`. The background colour still sets the text colour when a background image is added on top, and the field's help text says so once there's an image: a dark colour gives light text, a light colour dark text. With "None", text stays dark over the image.

## Primary page heading and the page's own title

**Primary page heading** (`isPrimaryHeading`, Advanced) makes the title an `<h1>` (otherwise `<h2>`), and hides the page's own title and publication date, since the Hero now provides them. Default: on for Hero, off for Section. One per page: a Hero marked as the primary heading warns in the editor when another Hero on the page is too ("Another block is already the main heading for this page…").

The hiding is CSS on the Hero's own modifier, so it's right in server-rendered HTML, works for any number of Heroes and cleans up by itself (browsers from late 2023 onwards):

```css
body:has(.hero-block--primary-heading) .documentFirstHeading { display: none; }
body:has(.hero-block--has-breadcrumbs) .breadcrumbs { display: none; }
```

This replaced `<body>` classes set during render (`has-hero-primary-heading`, `has-hero-breadcrumbs`). **Site themes that targeted the old body classes need the new selectors.**

**In the editor**, hiding the Title block's text left what looked like an empty block. There the page title shows faded (40%) instead, with a note above it: "This title is hidden on the page because a Hero block is set as the primary page heading. To show it again, untick “This is the primary page heading” in the Hero block’s Advanced settings." The note is drawn by CSS on `#page-edit` / `#page-add`; its words are the message `titleHiddenNote`, which the Hero hands to the stylesheet as `--juizi-hero-title-note` in the editor's language.

Only rely on the Hero's `<h1>` when it actually renders a title (page title or a typed one). Don't add `role="banner"`: Volto already renders the site header, and `<section>` + `<h1>` gives the right structure without the collision.

**Hide title visually** (`hideTitle`) keeps the title in the outline for screen readers and search engines (`visually-hidden`), for designs that don't need a visible heading. Never `display: none` for this.

## Breadcrumbs

`<nav aria-label="Breadcrumb">`; the current page is a `<span aria-current="page">`, not a link; separators are `aria-hidden`. With **Show breadcrumbs** on, the wrapper gets `hero-block--has-breadcrumbs` and the page's own breadcrumbs are hidden (above); make sure that selector matches the theme's breadcrumb container.

- Crumbs follow the block's text colour, underlined on hover only (shared link rules).
- The current page crumb is hidden visually by default (it's in the page title already). Restore it with `.hero-breadcrumbs [aria-current="page"] { display: inline; }`.
- The whole trail is hidden when it's only Home → this page (`data-depth="2"`). Restore it with `.hero-breadcrumbs[data-depth="2"] { display: flex; }`.

## Background media and motion

Background images, videos and overlays are `aria-hidden`. Videos carry `data-reducemotion="pause"` and pause for visitors who ask for less motion.

## Happy path — draft, confirm in first-time editor test

1. Add a **Hero** block at the top of the page. The canvas lists the two display styles.
2. Under **Options**, choose **Hero (page header)**. The page's title and description appear.
3. Under **Background**, pick a background image (or switch on **Use page preview image**).
4. Under **Buttons**, add a button: choose its link; the label fills in from the linked page.
5. Publish. The page's own title isn't shown twice.

For a band further down the page: add a Hero, choose **Section (content band)**, type the **Title** and **Description**, pick a **Background colour**, add buttons, publish.

## Decisions and trade-offs (2026-09 audit)

- Section bands use their own heading by default; saved ones keep today's behaviour (H1).
- Page title/breadcrumb hiding moved to CSS `:has()`; site themes need the new selectors (H2).
- Dates in the site's language; British English for English, e.g. "13 November 2024" (H6).
- Unfinished buttons are hidden from visitors and flagged for editors (H7), only while the Hero is otherwise empty.
- Alignment is a Left / Centre / Right choice, not icon buttons (X10).
- Renders inside `BlockWrapper`: the outer `block juiziHero` container carries `type-*`, `align-*` and `tone-*`; `hero-block` itself no longer carries `block` (S5/S7).
- The anchor id for same-page links is unchanged (the heading's slug on the published page).
- No `<h3>` or deeper heading option: the block defines sections; sub-headings belong in the body content.

## Known issues

- The TOC mode searches the whole page's blocks (Volto's `#page-document` in view, `#page-edit` / `#page-add` in edit; `tocContainer` in `tocHeadings.js`), so headings in other Light Theme background groups count too. Without those containers (a custom view) it climbs from the block to the first container holding another heading, falling back to the whole page.
- Changing saved pages: a listing or search block's headline now becomes a button (it's that block's title); before, every listing and search heading was skipped. Item titles that used to appear (carousel slides, content row cards, map list headings) disappear.

## Side image on the left

**Image side** (`sideImagePosition`: `right`, the default and what saved blocks without the field get, or `left`) swaps the image and the text on wide screens only (`hero-inner__side-layout--image-left`, `row-reverse` from 769px). The text stays first in the page, so screen readers and the stacked small-screen layout are unchanged; **On mobile** still decides whether the image goes above or below.

## Large title (2026-10, both styles 2026-11)

**Large title** (`largeTitle`, Layout panel, both styles) marks the band `hero-block--large-title`:

- **Section style:** the title takes the Hero style's size (`$juizi-hero-titles` in `juizi-common.scss`). For an opening band on a colour background, which the Hero style can't have (it takes a picture or video only).
- **Hero style:** the title goes larger still: `--juizi-hero-large-title-font-size` and `--juizi-hero-large-title-line-height`, 64px on wide screens, never below the Hero size (48px) on phones. The weight stays the Hero title's.

Off by default; saved blocks without it look the same. Until 2026-11 a Hero-style block ignored the switch and didn't offer it, so the only Hero-style blocks with it on are ones switched from the Section style with it on: those now show the larger title.
