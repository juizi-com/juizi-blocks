# Timeline blocks (`timelineStart`, `timelineDate`, `timelineEnd`)

Three blocks that turn part of a page into a timeline. They hold no other blocks: a card is whatever sits between its date and the next marker.

- **Timeline start**: heading, introduction, layout, colours and spacing. Adding one also adds the first date, a text block and the end.
- **Timeline date**: a date or number, a small line above the title, and a title. The blocks under it, up to the next date or the end, are its card.
- **Timeline end**: nothing to set. Every timeline needs one, even at the bottom of the page.

Shared parts (dashboard, colours, shared styling and tokens, conventions) are in the repository's root `README.md`.

## Registration

Defined in `index.js` and listed in `src/blocks/index.ts`. They have their own **Timeline** section in the block chooser (`TIMELINE_GROUP`), after **Juizi**, as they only make sense together. The dashboard lists the three separately: switch them on or off together. **Colours per block** shows Timeline start, whose list the dates use too.

## Happy path (draft, confirm in first-time editor test)

1. Add **Timeline start**.
2. Fill in the first date in the sidebar, and add its text, pictures or files under it.
3. Add a **Timeline date** for each next card.
4. **Preview** on the start shows the timeline as visitors will see it. **Edit timeline** goes back.

## Sidebar

Timeline start:

1. **Heading**, **Introduction**, **Layout** (Alternating or One side), **Colour of the date bars**.
2. **Background & spacing**: **Background colour** (with a real "None"), **Top padding**, **Bottom padding** (Default when empty).

Timeline date: **Date or number** (free text), **Small text above the title**, **Title**, **Colour of this date's bar**.

A bar takes its date's colour, else the timeline's, else the site's three in turn (`--juizi-timeline-bar-1` to `-3`). Text on bars and on the background follows the colour.

## What the editor sees

| State | Editor | Visitor |
| --- | --- | --- |
| No end | a warning on the start and on the last date; Preview is off | ordinary blocks: the heading, date bars and content, without the line and cards |
| A date outside a timeline | a warning on the date | its bar, as a heading |
| A date with no texts | "Add a date and a title in the sidebar" | its card without a bar, or nothing if it has no content either |
| Inside another block (columns, an accordion) | a warning on the start; Preview is off | ordinary blocks |

## How it works

Volto draws a page's blocks one after the other, so the blocks of a card have to be taken out of that list. `pageViews.jsx` wraps the page views in `config.views` and hands them a page whose layout leaves out the blocks of each finished timeline (`groupTimelines`). The start then draws them, with the site's own `RenderBlocks`. No file of Volto's or a theme's is overridden, so it works beside a site's own `RenderBlocks` or `RenderBlocksV2`. Nothing about this is saved.

A site's own page view that reads the page from the store, instead of its `content` prop, shows ordinary blocks. Use `content`.

Blocks in a card get only the card's blocks as `properties`. Code that looks at the blocks before it uses `wholePage(properties)` (`_shared/page.js`), as heading levels and figure numbers do.

## Decisions

- **Markers instead of a container**, so any block can go in a card and editing stays Volto's own list. The cost: moving or deleting a date leaves the blocks under it behind.
- **A missing end isn't filled in quietly.** Asking for one teaches editors where a timeline stops.
- **Cards float** left and right, so each sits lower than the one before it, whatever their heights.
- **Cards give blocks their padding**, so a block's own page gutter is removed inside one, unless it has a background colour. New block types may need adding to that list in `style.scss`.
- **Pictures and videos on the left or right** take half the card, with text round them, and the full width on phones.
- **Preview can't be clicked** (`inert`): its links would leave the editor and lose unsaved changes.

## Accessibility

- A `<section>` named by the heading, with the cards in an ordered list. Each bar is one heading, read as "1992, Subtitle, Title": `h3` under a heading, `h2` without one.
- Cards keep the page's order for screen readers and the keyboard.

## Styling

The tokens start with `--juizi-timeline-` (`theme/juizi-common.scss`): bar colours, date, title and small text sizes, card background, text, padding and shadow, link colour, line colour. Card corners use `--juizi-card-radius`. `--juizi-timeline-page-color` is the page's own colour, for the gap round each dot on a timeline without a background.

## Known issues

- Listings in half-width cards get long: three or four items is about right.
- Two listings with page numbers on one page have the same name for screen readers. That is Volto's pagination, not the timeline.
- Not yet tried inside a card: Hero, Events calendar, forms and maps.
