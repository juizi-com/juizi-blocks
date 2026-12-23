/**
 * The table block's data.
 *
 * The cells stay where Volto's own table block keeps them (`table.rows`).
 * Everything this extension adds sits in one extra key, `juiziTable`, so a
 * page still shows its table when the extension is switched off:
 *
 *   juiziTable: {
 *     displayMode,              'table' | 'cards-top' | 'cards-side'
 *     columnTitles,             'above' | 'inside' (cards-side only)
 *     headerColor, cardColor, stripes,
 *     backgroundColor, paddingTop, paddingBottom,
 *     columns: { <key of the column's title cell>: { group, text } },
 *   }
 *
 * A table without `displayMode` was made before the extension (or without
 * it) and is left to Volto's own view.
 */
import { hasRichText } from '../../components/Blocks/_shared/RichText';

export const BLOCK_ID = 'slateTable';
/** The dashboard's second switch for the block. Stored in the same list as
 * blocks that are off by default, so it needs nothing from the backend. */
export const EXTENSION_ID = 'slateTable-juizi';

export const TABLE = 'table';
export const CARDS_TOP = 'cards-top';
export const CARDS_SIDE = 'cards-side';

export const getSettings = (data = {}) => data.juiziTable || {};
export const hasTable = (data = {}) => !!data.table?.rows?.length;

const newKey = () => Math.floor(Math.random() * 2 ** 40).toString(32);
const emptyValue = () => [{ type: 'p', children: [{ text: '' }] }];

export const makeCell = (value, type = 'data') => ({
  key: newKey(),
  type,
  value: value || emptyValue(),
});

/** `values`: rows of cell values, the first row being the column titles. */
export const makeTable = (values) => ({
  // Volto's own settings, for when its view shows the table.
  hideHeaders: false,
  fixed: true,
  compact: false,
  basic: false,
  celled: true,
  inverted: false,
  striped: false,
  rows: values.map((cells, row) => ({
    key: newKey(),
    cells: cells.map((value) => makeCell(value, row === 0 ? 'header' : 'data')),
  })),
});

export const makeEmptyTable = (columns = 3, rows = 3) =>
  makeTable(
    Array.from({ length: rows }, () =>
      Array.from({ length: columns }, () => undefined),
    ),
  );

/** A cell value's text, without its formatting. */
export const plainText = (nodes = []) =>
  (nodes || [])
    .map((node) =>
      typeof node?.text === 'string'
        ? node.text
        : plainText(node?.children) + (node?.type === 'p' ? ' ' : ''),
    )
    .join('')
    .replace(/\s+/g, ' ')
    .trim();

/** The table's columns: [{ key, title, group, text }]. */
export const getColumns = (data = {}) => {
  const saved = getSettings(data).columns || {};
  return (data.table?.rows?.[0]?.cells || []).map((cell, index) => {
    const key = cell.key || `column${index}`;
    const { group = '', text } = saved[key] || {};
    return {
      key,
      title: plainText(cell.value),
      group: (group || '').trim(),
      text: hasRichText(text) ? text : undefined,
    };
  });
};

/** Columns next to each other with the same heading above them, as
 * [{ group, span }]. */
export const getGroups = (columns) =>
  columns.reduce((groups, { group }) => {
    const last = groups[groups.length - 1];
    if (last && last.group === group) last.span += 1;
    else groups.push({ group, span: 1 });
    return groups;
  }, []);

/** A column added between two that share a heading shares it too, so adding
 * one doesn't split the heading. `before` is the block before the change. */
export const shareHeadings = (before, data) => {
  const columns = getColumns(data);
  const known = new Set(getColumns(before).map(({ key }) => key));
  const added = columns.filter(
    ({ key, group }, index) =>
      !known.has(key) &&
      !group &&
      index > 0 &&
      columns[index - 1].group &&
      columns[index - 1].group === columns[index + 1]?.group,
  );
  if (!added.length) return data;
  const settings = getSettings(data);
  const details = { ...settings.columns };
  added.forEach(({ key }) => {
    const { group } = columns[columns.findIndex((c) => c.key === key) - 1];
    details[key] = { ...details[key], group };
  });
  return { ...data, juiziTable: { ...settings, columns: details } };
};

/**
 * The first column's cell as the row's title and the text under it: what
 * comes after the first line, or, on a single line, after its bold start
 * ("**Level 1:** the learning outcomes…").
 */
export const splitRowTitle = (value = []) => {
  const nodes = (value || []).filter((node) => plainText([node]));
  if (nodes.length !== 1)
    return { title: nodes.slice(0, 1), rest: nodes.slice(1) };
  const children = nodes[0].children || [];
  const first = children.findIndex((child) => plainText([child]));
  const start = children[first];
  const after = children.slice(first + 1);
  const isBold = start?.type === 'strong' || start?.bold;
  if (!isBold || !plainText(after)) return { title: nodes, rest: [] };
  return {
    title: [{ ...nodes[0], children: [start] }],
    rest: [{ ...nodes[0], children: after }],
  };
};

/**
 * Column headings and explanations carried over to a table pasted over an
 * old one, whose columns have new keys: matched by title, then, for a table
 * with as many columns, by position. What the pasted table brings itself
 * wins. `lost` names the columns whose details had nowhere to go.
 */
export const carryOverColumns = (oldData, table, pasted = {}) => {
  const before = getColumns(oldData);
  const after = getColumns({ table });
  const taken = new Set();
  const columns = {};
  const lost = [];
  const name = (title) => title.toLowerCase();
  const targets = before.map((column) => {
    const index = after.findIndex(
      (candidate, i) =>
        !taken.has(i) &&
        candidate.title &&
        name(candidate.title) === name(column.title),
    );
    if (index >= 0) taken.add(index);
    return index;
  });
  before.forEach((column, position) => {
    if (!column.group && !column.text) return;
    let index = targets[position];
    if (index < 0 && before.length === after.length && !taken.has(position)) {
      index = position;
      taken.add(position);
    }
    if (index < 0) {
      lost.push(column.title || String(position + 1));
      return;
    }
    columns[after[index].key] = {
      ...(column.group ? { group: column.group } : {}),
      ...(column.text ? { text: column.text } : {}),
    };
  });
  Object.entries(pasted).forEach(([key, details]) => {
    columns[key] = { ...columns[key], ...details };
  });
  return { columns, lost };
};
