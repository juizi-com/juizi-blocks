import { hasContent, parseTable } from './parseTable';
import {
  carryOverColumns,
  getColumns,
  getGroups,
  makeCell,
  makeEmptyTable,
  plainText,
  shareHeadings,
  splitRowTitle,
} from './model';

// As Word puts it on the clipboard: two header rows, merged cells.
const WORD = `<html><head><style>.x{color:red}</style></head><body><!--StartFragment-->
<table class=MsoTable>
<tr><td></td><td colspan=3><p class=MsoNormal><b>Domains of learning<o:p></o:p></b></p></td></tr>
<tr><td rowspan=2><p><b>Level</b></p></td><td><p>Knowledge</p></td><td><p>Skills</p></td><td><p>Autonomy</p></td></tr>
<tr><td><p>Type of knowledge</p><p>Scope &amp; depth</p></td><td><p>Type of skills</p></td><td><p>Context</p></td></tr>
<tr><td><p><b>Level 1:</b> the learning outcomes</p></td><td><p>simple
  knowledge</p></td><td><p><b>Simple</b> skills<br>to solve <i>simple</i> problems</p></td><td>
  <p class=MsoListParagraph><span style='mso-list:Ignore'>·<span>&nbsp;&nbsp;</span></span>supervised</p>
  <p class=MsoListParagraph><span style='mso-list:Ignore'>·</span>structured</p></td></tr>
<tr><td><p>Level 2</p></td><td colspan=2><p>shared</p></td><td><p><a href="javascript:alert(1)">bad</a> <a href="https://example.org">good</a></p></td></tr>
</table></body></html>`;

const titles = (result) => getColumns(result).map(({ title }) => title);

describe('parseTable', () => {
  const result = parseTable({ html: WORD });
  const data = {
    table: result.table,
    juiziTable: { columns: result.columns },
  };

  it('reads titles, the shared heading and explanations', () => {
    expect(titles(result)).toEqual([
      'Level',
      'Knowledge',
      'Skills',
      'Autonomy',
    ]);
    const columns = getColumns(data);
    expect(columns.map(({ group }) => group)).toEqual([
      '',
      'Domains of learning',
      'Domains of learning',
      'Domains of learning',
    ]);
    expect(getGroups(columns)).toEqual([
      { group: '', span: 1 },
      { group: 'Domains of learning', span: 3 },
    ]);
    expect(columns[0].text).toBeUndefined();
    expect(columns[1].text.data).toBe(
      '<p>Type of knowledge</p><p>Scope &amp; depth</p>',
    );
    expect(result.notes).toEqual({
      groups: true,
      explanations: true,
      merged: true,
    });
  });

  it('keeps lines, bold, italics and lists in a cell', () => {
    const [, level1] = result.table.rows;
    expect(level1.cells[2].value).toEqual([
      {
        type: 'p',
        children: [
          { text: '' },
          { type: 'strong', children: [{ text: 'Simple' }] },
          { text: ' skills' },
        ],
      },
      {
        type: 'p',
        children: [
          { text: 'to solve ' },
          { type: 'em', children: [{ text: 'simple' }] },
          { text: ' problems' },
        ],
      },
    ]);
    expect(level1.cells[1].value[0].children[0].text).toBe('simple knowledge');
    expect(level1.cells[3].value[0].type).toBe('ul');
    expect(level1.cells[3].value[0].children).toHaveLength(2);
  });

  it('repeats merged cells and drops unsafe links', () => {
    const level2 = result.table.rows[2];
    expect(plainText(level2.cells[1].value)).toBe('shared');
    expect(plainText(level2.cells[2].value)).toBe('shared');
    const json = JSON.stringify(level2.cells[3].value);
    expect(json).toContain('https://example.org');
    expect(json).not.toContain('javascript');
  });

  it("reads Excel's bold from its stylesheet", () => {
    const { table } = parseTable({
      html: '<style>.xl65 {font-weight:700;}</style><table><tr><td>A</td><td>B</td></tr><tr><td class=xl65>One</td><td>2</td></tr></table>',
    });
    expect(table.rows[1].cells[0].value[0].children[1].type).toBe('strong');
  });

  it('reads plain text from a spreadsheet', () => {
    const { table, columns } = parseTable({
      text: 'Year\tNote\r\n2025\t"two\nlines ""quoted"""\r\n',
    });
    expect(table.rows).toHaveLength(2);
    expect(table.rows[1].cells[1].value).toHaveLength(2);
    expect(plainText(table.rows[1].cells[1].value)).toBe('two lines "quoted"');
    expect(columns).toEqual({});
  });

  it('gives null when there is no table', () => {
    expect(parseTable({ text: 'Just a sentence.' })).toBeNull();
    expect(parseTable({ html: '<p>No table</p>', text: 'No' })).toBeNull();
    expect(parseTable()).toBeNull();
  });
});

describe('model', () => {
  it('starts empty', () => {
    const table = makeEmptyTable();
    expect(table.rows).toHaveLength(3);
    expect(hasContent(table)).toBe(false);
  });

  it('splits a row title from the text under it', () => {
    const p = (...children) => ({ type: 'p', children });
    const bold = { type: 'strong', children: [{ text: 'Level 1:' }] };
    const text = (nodes) => plainText(nodes);
    const inline = splitRowTitle([
      p({ text: '' }, bold, { text: ' outcomes' }),
    ]);
    expect([text(inline.title), text(inline.rest)]).toEqual([
      'Level 1:',
      'outcomes',
    ]);
    const lines = splitRowTitle([p({ text: 'One' }), p({ text: 'Two' })]);
    expect([text(lines.title), text(lines.rest)]).toEqual(['One', 'Two']);
    expect(splitRowTitle([p({ text: 'Only' })]).rest).toEqual([]);
    expect(splitRowTitle(undefined)).toEqual({ title: [], rest: [] });
  });

  it('gives a column added inside a shared heading that heading', () => {
    const { table } = parseTable({ text: 'L\tA\tB\n1\t2\t3' });
    const [l, a, b] = table.rows[0].cells;
    const juiziTable = {
      columns: { [a.key]: { group: 'G' }, [b.key]: { group: 'G' } },
    };
    const withCells = (cells) => ({
      table: { rows: [{ cells }] },
      juiziTable,
    });
    const before = withCells([l, a, b]);
    const groups = (cells) =>
      getGroups(getColumns(shareHeadings(before, withCells(cells))));
    expect(groups([l, a, makeCell(), b])).toEqual([
      { group: '', span: 1 },
      { group: 'G', span: 3 },
    ]);
    expect(groups([l, a, b, makeCell()])).toEqual([
      { group: '', span: 1 },
      { group: 'G', span: 2 },
      { group: '', span: 1 },
    ]);
    expect(shareHeadings(before, before)).toBe(before);
  });

  it('carries column details over by title, then position', () => {
    const old = parseTable({ text: 'L\tA\tB\tC\n1\t2\t3\t4' });
    const keys = old.table.rows[0].cells.map(({ key }) => key);
    const oldData = {
      table: old.table,
      juiziTable: {
        columns: {
          [keys[1]]: { group: 'G' },
          [keys[2]]: { text: { data: '<p>About B</p>' } },
        },
      },
    };
    const moved = parseTable({ text: 'L\tb\tA2\tC\n1\t2\t3\t4' });
    const carried = carryOverColumns(oldData, moved.table);
    const columns = getColumns({ table: moved.table, juiziTable: carried });
    expect(columns[1].text.data).toBe('<p>About B</p>');
    // A's own place went to B, so there's nowhere sure to put it.
    expect(carried.lost).toEqual(['A']);

    const renamed = parseTable({ text: 'L\tA new\tB\tC\n1\t2\t3\t4' });
    const kept = carryOverColumns(oldData, renamed.table);
    expect(kept.lost).toEqual([]);
    expect(
      getColumns({ table: renamed.table, juiziTable: kept })[1].group,
    ).toBe('G');
  });
});
