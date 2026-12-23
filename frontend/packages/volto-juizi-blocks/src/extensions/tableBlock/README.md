# Table extension

Juizi additions to Volto's own Table block (`slateTable`): a start screen,
pasting from Word or Excel, three layouts, column explanations, the site's
colours, and background and padding. It is still Volto's block: the cells are
saved where Volto saves them (`table.rows`) and edited with Volto's editor.

## How an editor uses it

Once the options are switched on for the site (see below):

1. Add **Table** from the Juizi group.
2. Choose **Start with an empty table**, or **Paste from Word or Excel**.
3. Type in the table. **Preview** shows it as visitors will see it.
4. In the sidebar, choose a **Display style**, add a heading or an
   explanation to a column, and set colours, background and padding.

**Paste a new version** replaces the table. If there is text in it, the
editor is asked first. Explanations and headings stay with columns that have
the same title (or, failing that, the same position), and a note names any
that were removed.

| Display style | What visitors see |
| --- | --- |
| Table (default) | Rows and columns with a coloured title row |
| Cards, row title on top | A heading for each row, with a card per column under it |
| Cards, row title at the side | The row title on the left, a card per column beside it. Column titles show once above the columns, or in every card |

The first column has the same options as the others. Where its title isn't
shown above the columns (row title on top, titles in every card, and phones),
its explanation opens from an information button beside each row title.

## What pasting does

- Keeps lines, bold, italics, lists and safe links. Other formatting is left
  behind, so the site's own styles apply.
- A merged heading in the top row becomes the heading above its columns.
- Text in a row under the column titles, with nothing in the first column,
  becomes each column's explanation.
- Other merged cells are split and their text repeated, with a note asking the
  editor to check them.

## Decisions

- **Older tables don't change.** Without `juiziTable.displayMode`, Volto's own
  view and editor are used, and the sidebar offers Display style as an option.
- **Extra settings are saved under `juiziTable`.** Without this add-on, or with
  the extension switched off, the page shows a plain table: explanations and
  shared headings are hidden, but nothing is lost.
- **Only config is extended, no file is shadowed.** Everything is decided when
  the block renders, so it works in either add-on order with
  volto-light-theme, which replaces the block's sidebar fields.
- **Our fields go through Volto's own sidebar form** (`toFormData` and
  `fromFormData`), because the table editor draws that form itself.
- **The first header colour is one that text can be read on**, picked from the
  site's colours. The editor gets a warning on choosing one that isn't.

## Switching it on

The options are off until a site switches them on: in the Blocks dashboard,
find **Table** and tick **Juizi options for tables** (saved as
`slateTable-juizi` in `enabled_blocks`). The block then moves to the Juizi
group. Switched off again, it goes back to its usual group. The block itself
has its own switch, as every block does.

## Theming

`--juizi-table-width`, `--juizi-table-heading-font-family`, `-size`, `-weight`
and `-color`, `--juizi-table-accent-color`, `--juizi-table-card-radius`.

## Known issues

- Volto's "sortable" setting has no effect in the new layouts.
- Built and tested on Volto 18, with volto-light-theme 7 and without it. Not
  yet tested on newer versions.
- Pasting was tested with HTML shaped like Word's, not yet with files copied
  from Word or Excel themselves.
