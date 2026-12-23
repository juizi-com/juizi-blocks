/**
 * What visitors see for a table with a display style. One real <table> for
 * every style; the styles are CSS (style.css). The table roles are repeated
 * as attributes because browsers drop them from a table laid out as a grid.
 *
 * On narrow containers every style stacks: each cell then shows its own
 * column title and the header is hidden. Which one shows is up to CSS, so
 * the server and the browser render the same markup.
 */
/* eslint-disable jsx-a11y/no-redundant-roles, jsx-a11y/no-interactive-element-to-noninteractive-role --
   see above: a table laid out as a grid loses its own roles. */
import React, { useState } from 'react';
import { useIntl } from 'react-intl';
import { Info } from 'lucide-react';
import { serializeNodes } from '@plone/volto-slate/editor/render';
import BlockErrorBoundary from '../../components/Blocks/_shared/BlockErrorBoundary';
import BlockWrapper from '../../components/Blocks/_shared/BlockWrapper';
import RichText from '../../components/Blocks/_shared/RichText';
import {
  CARDS_SIDE,
  CARDS_TOP,
  getColumns,
  getGroups,
  getSettings,
  hasTable,
  plainText,
  splitRowTitle,
} from './model';
import { frameProps } from './frame';
import messages from './messages';
import './style.css';

const Explanation = ({
  column,
  id,
  open,
  onToggle,
  className = 'juizi-table__label',
  after,
  children,
}) => {
  const intl = useIntl();
  return (
    <>
      <div className={className}>
        <span>{children}</span>
        {column.text && (
          <button
            type="button"
            className="juizi-table__info"
            aria-expanded={open}
            aria-controls={id}
            aria-label={
              column.title
                ? intl.formatMessage(messages.about, { name: column.title })
                : intl.formatMessage(messages.columnText)
            }
            onClick={onToggle}
          >
            <Info size={22} aria-hidden="true" />
          </button>
        )}
      </div>
      {after}
      {column.text && (
        <div className="juizi-table__about" id={id} hidden={!open}>
          {open && <RichText data={column.text} />}
        </div>
      )}
    </>
  );
};

export const TableLayout = ({ data, blockId }) => {
  // Open explanations, as "row:column" ("head" for the header row).
  const [open, setOpen] = useState([]);
  const settings = getSettings(data);
  const { displayMode } = settings;
  const columns = getColumns(data);
  const groups = getGroups(columns);
  const hasHeader = !data.table.hideHeaders;
  const isTop = displayMode === CARDS_TOP;
  const isInside =
    displayMode === CARDS_SIDE && settings.columnTitles === 'inside';
  const hasGroups = !isTop && groups.some(({ group }) => group);
  const rows = data.table.rows.slice(1);

  // Explanations beside each other open together, so their cells stay level.
  // Stacked, only the one asked for.
  const toggle = (row, column) => (event) => {
    const button = event.currentTarget;
    const { offsetTop } = button.closest('[data-explained]');
    const ids = [...button.closest('tr').querySelectorAll('[data-explained]')]
      .filter((cell) => cell.offsetTop === offsetTop)
      .map((cell) => `${row}:${cell.dataset.explained}`);
    const isOpen = open.includes(`${row}:${column}`);
    setOpen((current) =>
      isOpen
        ? current.filter((id) => !ids.includes(id))
        : [...current.filter((id) => !ids.includes(id)), ...ids],
    );
  };
  const explanationProps = (row, index) => ({
    column: columns[index],
    id: `table-${blockId}-${row}-${index}`,
    open: open.includes(`${row}:${index}`),
    onToggle: toggle(row, index),
  });

  return (
    <table
      role="table"
      className={[
        'juizi-table__table',
        `juizi-table__table--${displayMode}`,
        isInside && 'juizi-table__table--titles-inside',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ '--juizi-table-columns': Math.max(columns.length - 1, 1) }}
    >
      {hasHeader && !isTop && (hasGroups || !isInside) && (
        <thead role="rowgroup">
          {hasGroups && (
            <tr role="row" className="juizi-table__groups">
              {groups.map(({ group, span }, index) =>
                group ? (
                  <th
                    key={index}
                    role="columnheader"
                    scope="colgroup"
                    colSpan={span}
                    aria-colspan={span}
                    style={{ '--juizi-table-span': span }}
                  >
                    {group}
                  </th>
                ) : (
                  <td
                    key={index}
                    role="cell"
                    colSpan={span}
                    style={{ '--juizi-table-span': span }}
                  />
                ),
              )}
            </tr>
          )}
          {!isInside && (
            <tr role="row">
              {columns.map((column, index) => (
                <th
                  key={column.key}
                  role="columnheader"
                  scope="col"
                  {...(column.text ? { 'data-explained': index } : {})}
                >
                  <Explanation {...explanationProps('head', index)}>
                    {serializeNodes(data.table.rows[0].cells[index].value)}
                  </Explanation>
                </th>
              ))}
            </tr>
          )}
        </thead>
      )}
      <tbody role="rowgroup">
        {rows.map((row, rowIndex) => {
          const { title, rest } = splitRowTitle(row.cells[0]?.value);
          // The first column's title only shows above the columns. Without
          // it, its explanation opens from each row's title.
          const isExplained = hasHeader && !!columns[0]?.text;
          const rowText = rest.length > 0 && (
            <div className="juizi-table__row-text">{serializeNodes(rest)}</div>
          );
          return (
            <tr role="row" key={row.key || rowIndex}>
              <th
                role="rowheader"
                scope="row"
                {...(isExplained ? { 'data-explained': 0 } : {})}
              >
                {isExplained ? (
                  <Explanation
                    {...explanationProps(rowIndex, 0)}
                    className="juizi-table__row-title juizi-table__row-title--explained"
                    after={rowText}
                  >
                    {serializeNodes(title)}
                  </Explanation>
                ) : (
                  <>
                    <div className="juizi-table__row-title">
                      {serializeNodes(title)}
                    </div>
                    {rowText}
                  </>
                )}
              </th>
              {row.cells.slice(1).map((cell, cellIndex) => {
                const index = cellIndex + 1;
                const column = columns[index];
                return (
                  <td
                    role="cell"
                    key={cell.key || index}
                    {...(column?.text ? { 'data-explained': index } : {})}
                  >
                    {hasHeader && column?.title && (
                      <div className="juizi-table__cell-label">
                        <Explanation {...explanationProps(rowIndex, index)}>
                          {column.title}
                        </Explanation>
                      </div>
                    )}
                    {plainText(cell.value) ? serializeNodes(cell.value) : null}
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};

const TableView = (props) => {
  const { data } = props;
  if (!hasTable(data)) return null;
  return (
    <BlockErrorBoundary resetKey={JSON.stringify(data)}>
      <BlockWrapper {...props}>
        <div {...frameProps(data)}>
          <div className="juizi-table__inner">
            <TableLayout data={data} blockId={props.id || props.block} />
          </div>
        </div>
      </BlockWrapper>
    </BlockErrorBoundary>
  );
};

export default TableView;
