/**
 * A table copied from Word, Excel, Google Docs or a web page, as the table
 * block's data. Reads the formatted copy on the clipboard, which keeps the
 * lines inside a cell, bold, italics, lists and merged cells; without one,
 * the plain text (cells separated by tabs).
 *
 * Runs in the browser only, when an editor pastes.
 */
import { makeTable, plainText } from './model';

const BLOCK_TAGS = /^(P|DIV|LI|UL|OL|H[1-6]|BLOCKQUOTE|TABLE|TR|TD|TH)$/;
const SKIPPED_TAGS = /^(STYLE|SCRIPT|TEMPLATE|IMG|SVG)$/;
const SAFE_LINK = /^(https?:|mailto:)/i;

const escapeHtml = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Excel puts bold in a stylesheet: the class names that mean bold. */
const boldClasses = (doc) => {
  const css = [...doc.querySelectorAll('style')]
    .map((style) => style.textContent)
    .join('\n');
  return [...css.matchAll(/\.([\w-]+)\s*\{([^}]*)\}/g)]
    .filter(([, , rules]) => /font-weight:\s*(bold|[6-9]00)/i.test(rules))
    .map(([, name]) => name);
};

/** An element's lines: [{ list, runs: [{ text, bold, italic, link }] }]. */
const readLines = (element, bold) => {
  const lines = [];
  let line = { list: false, runs: [] };
  const flush = () => {
    if (line.runs.some((run) => run.text.trim())) lines.push(line);
    line = { list: false, runs: [] };
  };
  const walk = (node, marks) => {
    if (node.nodeType === 3) {
      const text = node.nodeValue.replace(/[\s\u00a0]+/g, ' ');
      if (text) line.runs.push({ ...marks, text });
      return;
    }
    if (node.nodeType !== 1) return;
    const tag = node.tagName.toUpperCase();
    if (SKIPPED_TAGS.test(tag)) return;
    if (tag === 'BR') {
      flush();
      return;
    }
    const style = node.getAttribute('style') || '';
    // Word writes a list item's bullet as text, marked like this.
    if (/mso-list:\s*ignore/i.test(style)) {
      line.list = true;
      return;
    }
    const weight = /font-weight:\s*(\w+)/i.exec(style)?.[1];
    const isBold = weight
      ? /^(bold|[6-9]00)$/i.test(weight)
      : /^(B|STRONG)$/.test(tag) ||
        [...node.classList].some((name) => bold.includes(name));
    const next = {
      bold: weight && !isBold ? false : marks.bold || isBold,
      italic:
        marks.italic ||
        /^(I|EM)$/.test(tag) ||
        /font-style:\s*italic/i.test(style),
      link:
        tag === 'A' && SAFE_LINK.test(node.getAttribute('href') || '')
          ? node.getAttribute('href')
          : marks.link,
    };
    const isBlock = BLOCK_TAGS.test(tag);
    if (isBlock) flush();
    if (tag === 'LI') line.list = true;
    node.childNodes.forEach((child) => walk(child, next));
    if (isBlock) flush();
  };
  walk(element, {});
  flush();
  return lines;
};

/** Runs with the same formatting joined, without space at either end. */
const tidyRuns = (runs) => {
  const joined = [];
  runs.forEach((run) => {
    const last = joined[joined.length - 1];
    const same =
      last &&
      !!last.bold === !!run.bold &&
      !!last.italic === !!run.italic &&
      last.link === run.link;
    if (same) last.text += run.text;
    else joined.push({ ...run });
  });
  joined.forEach((run) => {
    run.text = run.text.replace(/ +/g, ' ');
  });
  while (joined.length && !joined[0].text.trim()) joined.shift();
  while (joined.length && !joined[joined.length - 1].text.trim()) joined.pop();
  if (joined.length) {
    joined[0].text = joined[0].text.replace(/^ /, '');
    const last = joined[joined.length - 1];
    last.text = last.text.replace(/ $/, '');
  }
  return joined;
};

const toChildren = (runs) => {
  const children = tidyRuns(runs).map(({ text, bold, italic, link }) => {
    let node = { text };
    if (italic) node = { type: 'em', children: [node] };
    if (bold) node = { type: 'strong', children: [node] };
    if (link) node = { type: 'link', data: { url: link }, children: [node] };
    return node;
  });
  // The editor wants text before and after anything formatted.
  if (children[0]?.type) children.unshift({ text: '' });
  if (children[children.length - 1]?.type) children.push({ text: '' });
  return children;
};

const toValue = (lines) => {
  const nodes = [];
  lines.forEach(({ list, runs }) => {
    const children = toChildren(runs);
    if (!list) {
      nodes.push({ type: 'p', children });
      return;
    }
    const last = nodes[nodes.length - 1];
    const item = { type: 'li', children };
    if (last?.type === 'ul') last.children.push(item);
    else nodes.push({ type: 'ul', children: [item] });
  });
  return nodes.length ? nodes : undefined;
};

/** The rich text field's value for the lines of an explanation. */
const toRichText = (lines) => {
  const text = ({ runs }) =>
    tidyRuns(runs)
      .map((run) => {
        const inner = escapeHtml(run.text);
        const italic = run.italic ? `<em>${inner}</em>` : inner;
        return run.bold ? `<strong>${italic}</strong>` : italic;
      })
      .join('');
  const html = lines
    .map((line, index) => {
      if (!line.list) return `<p>${text(line)}</p>`;
      const open = lines[index - 1]?.list ? '' : '<ul>';
      const close = lines[index + 1]?.list ? '' : '</ul>';
      return `${open}<li>${text(line)}</li>${close}`;
    })
    .join('');
  return { 'content-type': 'text/html', data: html, encoding: 'utf8' };
};

const linesText = (lines) =>
  lines
    .map(({ runs }) => runs.map((run) => run.text).join(''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

/** Rows of { lines, colSpan, rowSpan, row, column }, with a merged cell
 * repeated in every place it covers. */
const readGrid = (table, bold) => {
  const grid = [];
  [...table.rows].forEach((tr, row) => {
    grid[row] = grid[row] || [];
    let column = 0;
    [...tr.cells].forEach((td) => {
      while (grid[row][column]) column += 1;
      const colSpan = Math.min(Math.max(td.colSpan || 1, 1), 100);
      const rowSpan = Math.min(
        Math.max(td.rowSpan || 1, 1),
        table.rows.length - row,
      );
      const cell = {
        lines: readLines(td, bold),
        colSpan,
        rowSpan,
        row,
        column,
      };
      for (let r = row; r < row + rowSpan; r += 1) {
        grid[r] = grid[r] || [];
        for (let c = column; c < column + colSpan; c += 1) grid[r][c] = cell;
      }
      column += colSpan;
    });
  });
  return grid;
};

/** Plain text from a spreadsheet: tabs between cells; a cell with several
 * lines (or a quote) is in double quotes, with "" for a quote. */
const readText = (text) => {
  const rows = [[]];
  let cell = '';
  let quoted = false;
  const source = text.replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell === '') quoted = true;
    else if (char === '\t' || char === '\n') {
      rows[rows.length - 1].push(cell);
      cell = '';
      if (char === '\n') rows.push([]);
    } else cell += char;
  }
  rows[rows.length - 1].push(cell);
  return rows.map((cells, row) =>
    cells.map((value, column) => ({
      lines: value
        .split('\n')
        .filter((line) => line.trim())
        .map((line) => ({ list: false, runs: [{ text: line.trim() }] })),
      colSpan: 1,
      rowSpan: 1,
      row,
      column,
    })),
  );
};

/**
 * { table, columns, notes } or null when there's no table to read.
 *
 * - A first row with a merged cell ("Domains of learning" over three
 *   columns) becomes the headings above those columns.
 * - Rows under the column titles that have no title of their own become the
 *   columns' explanations.
 * - Cells merged further down are repeated in each place they covered.
 *
 * `notes` says which of these happened, for the message to the editor:
 * { groups, explanations, merged }.
 */
export const parseTable = ({ html = '', text = '' } = {}) => {
  let grid = [];
  if (/<table/i.test(html)) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const [largest] = [...doc.querySelectorAll('table')].sort(
      (a, b) =>
        b.querySelectorAll('td, th').length -
        a.querySelectorAll('td, th').length,
    );
    if (largest) grid = readGrid(largest, boldClasses(doc));
  } else if (text.includes('\t')) {
    grid = readText(text);
  }
  const blank = { lines: [], colSpan: 1, rowSpan: 1 };
  const width = Math.max(0, ...grid.map((row) => row.length));
  const isBlank = (cell) => !cell || !linesText(cell.lines);
  grid = grid
    .map((row) => Array.from({ length: width }, (_, i) => row[i] || blank))
    .filter((row) => !row.every(isBlank));
  if (width < 2 || !grid.length) return null;

  const notes = { groups: false, explanations: false, merged: false };
  const groups = {};
  let header = 0;
  if (grid.length > 2 && grid[0].some((cell) => cell.colSpan > 1)) {
    grid[0].forEach((cell, column) => {
      if (column > 0 && cell.colSpan > 1 && !isBlank(cell)) {
        groups[column] = linesText(cell.lines);
        notes.groups = true;
      }
    });
    header = 1;
  }

  const titles = grid[header];
  const explanations = {};
  let body = header + 1;
  // "Level" merged down over more header rows, or rows without a title.
  while (
    body < grid.length - 1 &&
    (grid[body][0] === titles[0] ||
      (isBlank(grid[body][0]) && !grid[body].every(isBlank)))
  ) {
    grid[body].forEach((cell, column) => {
      if (column === 0 || isBlank(cell) || cell === titles[column]) return;
      explanations[column] = [...(explanations[column] || []), ...cell.lines];
      notes.explanations = true;
    });
    body += 1;
  }

  const rows = grid.slice(body);
  notes.merged = rows.some((row) =>
    row.some((cell) => cell.colSpan > 1 || cell.rowSpan > 1),
  );
  const plain = (cell) => {
    const title = linesText(cell.lines);
    return title ? [{ type: 'p', children: [{ text: title }] }] : undefined;
  };
  const table = makeTable([
    titles.map(plain),
    ...rows.map((row) => row.map((cell) => toValue(cell.lines))),
  ]);
  const columns = {};
  table.rows[0].cells.forEach((cell, column) => {
    const details = {
      ...(groups[column] ? { group: groups[column] } : {}),
      ...(explanations[column]
        ? { text: toRichText(explanations[column]) }
        : {}),
    };
    if (Object.keys(details).length) columns[cell.key] = details;
  });
  return { table, columns, notes };
};

/** Whether a table has anything typed in it yet. */
export const hasContent = (table) =>
  (table?.rows || []).some((row) =>
    (row.cells || []).some((cell) => plainText(cell.value)),
  );
