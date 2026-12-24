/**
 * The table block's editor. Cells, rows and columns are edited with Volto's
 * own table editor; around it this adds the start screen, pasting, a
 * preview and the sidebar.
 *
 * - No table yet: the start screen.
 * - A table with a display style: Volto's editor, with our fields in its
 *   sidebar form (it only shows one form, so ours can't sit beside it).
 * - A table from before the extension: Volto's editor and sidebar, with a
 *   "Display style" field to opt in.
 */
import React, { useState } from 'react';
import { useIntl } from 'react-intl';
import isEqual from 'lodash/isEqual';
import { Info } from 'lucide-react';
import BlockPlaceholder from '../../components/Blocks/_shared/BlockPlaceholder';
import EditHint from '../../components/Blocks/_shared/EditHint';
import { translator } from '../../components/Blocks/_shared/i18n';
import {
  canDimText,
  getBlockColorList,
  getContrastingColor,
} from '../../config/colors';
import {
  BLOCK_ID,
  CARDS_SIDE,
  CARDS_TOP,
  TABLE,
  carryOverColumns,
  getColumns,
  getGroups,
  getSettings,
  hasTable,
  makeEmptyTable,
  shareHeadings,
} from './model';
import { hasContent } from './parseTable';
import {
  displayModeField,
  fromFormData,
  tableSchema,
  toFormData,
} from './schema';
import { frameProps } from './frame';
import PasteTable from './PasteTable';
import { TableLayout } from './View';
import messages from './messages';
import './style.css';
import './edit.css';

/** Whether the text on a colour can be read (4.5:1). */
const isReadable = (color) => !color || canDimText(color, 1);

/** What a new table starts with: the site's first dark colour that text can
 * be read on behind the column titles, and shaded rows. */
export const startSettings = (displayMode = TABLE) => {
  const colors = getBlockColorList(BLOCK_ID);
  const readable = colors.find(
    ([value, , lightness]) => lightness === 'dark' && isReadable(value),
  );
  const headerColor =
    readable?.[0] || getContrastingColor('transparent', colors);
  return {
    displayMode,
    columnTitles: 'above',
    stripes: true,
    ...(headerColor ? { headerColor } : {}),
  };
};

const withEnhancer = (blocksConfig, enhance) => {
  const own = blocksConfig?.[BLOCK_ID]?.schemaEnhancer;
  return {
    ...blocksConfig,
    [BLOCK_ID]: {
      ...blocksConfig?.[BLOCK_ID],
      schemaEnhancer: (args) => enhance(args, own ? own(args) : args.schema),
    },
  };
};

/** Volto's own sidebar, for older tables, with the way in on top. */
const optIn = ({ intl }, schema) => ({
  ...schema,
  fieldsets: schema.fieldsets.map((fieldset, index) =>
    index === 0
      ? { ...fieldset, fields: ['juiziDisplayMode', ...fieldset.fields] }
      : fieldset,
  ),
  properties: {
    ...schema.properties,
    juiziDisplayMode: displayModeField(
      translator(intl),
      translator(intl)(messages.displayHelpClassic),
    ),
  },
});

const StartScreen = ({ block, onStart }) => {
  const intl = useIntl();
  const [pasting, setPasting] = useState(false);
  const t = (message) => intl.formatMessage(message);
  const id = `juizi-table-${block}`;
  if (pasting) {
    return (
      <BlockPlaceholder blockClass="juizi-table">
        <PasteTable
          id={id}
          onTable={onStart}
          onBack={() => setPasting(false)}
        />
      </BlockPlaceholder>
    );
  }
  const choices = [
    {
      id: 'empty',
      name: messages.startEmpty,
      help: messages.startEmptyHelp,
      onClick: () => onStart({ table: makeEmptyTable() }),
    },
    {
      id: 'paste',
      name: messages.startPaste,
      help: messages.startPasteHelp,
      onClick: () => setPasting(true),
    },
  ];
  return (
    <BlockPlaceholder blockClass="juizi-table" prompt={t(messages.startPrompt)}>
      <div className="juizi-table-start">
        {choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            className="juizi-table-start__choice"
            onClick={choice.onClick}
          >
            <strong>{t(choice.name)}</strong>
            <span>{t(choice.help)}</span>
          </button>
        ))}
      </div>
      <p className="juizi-table-start__note">{t(messages.startNote)}</p>
    </BlockPlaceholder>
  );
};

/** The headings above the columns, and which columns have an explanation:
 * Volto's editor has no place for them, so they sit on top of it. */
const ColumnStrip = ({ data }) => {
  const intl = useIntl();
  const columns = getColumns(data);
  const groups = getGroups(columns);
  const isTop = getSettings(data).displayMode === CARDS_TOP;
  const hasGroups = !isTop && groups.some(({ group }) => group);
  if (!hasGroups && !columns.some(({ text }) => text)) return null;
  const grid = {
    gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))`,
  };
  return (
    <div className="juizi-table-strip">
      {hasGroups && (
        <div className="juizi-table-strip__row" style={grid}>
          {groups.map(({ group, span }, index) => (
            <span
              key={index}
              className={group ? 'juizi-table-strip__group' : undefined}
              style={{ gridColumn: `span ${span}` }}
            >
              {group}
            </span>
          ))}
        </div>
      )}
      <div className="juizi-table-strip__row" style={grid}>
        {columns.map(({ key, text }) => (
          <span key={key}>
            {text && (
              <span className="juizi-table-strip__explained">
                <Info size={16} aria-hidden="true" />
                {intl.formatMessage(messages.hasExplanation)}
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
};

const TableEdit = ({ BaseEdit, ...props }) => {
  const { block, blocksConfig, data, onChangeBlock } = props;
  const intl = useIntl();
  const t = (message, values) => intl.formatMessage(message, values);
  const [previewing, setPreviewing] = useState(false);
  const [pasting, setPasting] = useState(false);
  // A pasted table waiting for "Replace the table".
  const [waiting, setWaiting] = useState(null);
  const [notes, setNotes] = useState([]);
  const settings = getSettings(data);

  const applyTable = ({ table, columns: pasted, notes: read }) => {
    const { columns, lost } = carryOverColumns(data, table, pasted);
    const { columns: old, ...current } = settings;
    onChangeBlock(block, {
      ...data,
      '@type': BLOCK_ID,
      table: { ...table, hideHeaders: false },
      juiziTable: {
        ...(current.displayMode ? current : { ...startSettings(), ...current }),
        ...(Object.keys(columns).length ? { columns } : {}),
      },
    });
    setNotes(
      read
        ? [
            t(messages.pasted, {
              columns: table.rows[0].cells.length,
              rows: table.rows.length - 1,
            }),
            read.groups && t(messages.pastedGroups),
            read.explanations && t(messages.pastedExplanations),
            read.merged && t(messages.pastedMerged),
            lost.length > 0 &&
              t(messages.pastedLost, { names: lost.join(', ') }),
          ].filter(Boolean)
        : [],
    );
    setWaiting(null);
    setPasting(false);
    setPreviewing(false);
  };

  if (!hasTable(data)) {
    return <StartScreen block={block} onStart={applyTable} />;
  }

  if (!settings.displayMode) {
    return (
      <BaseEdit
        {...props}
        blocksConfig={withEnhancer(blocksConfig, optIn)}
        onChangeBlock={(id, { juiziDisplayMode, ...next }) =>
          onChangeBlock(
            id,
            juiziDisplayMode
              ? {
                  ...next,
                  juiziTable: {
                    ...next.juiziTable,
                    ...startSettings(juiziDisplayMode),
                  },
                }
              : next,
          )
        }
      />
    );
  }

  const saveChange = (id, next) => {
    const changed = shareHeadings(data, fromFormData(next));
    const { displayMode, columnTitles } = getSettings(changed);
    // Without a style it would be an older table again.
    if (!displayMode || isEqual(changed, data)) return;
    onChangeBlock(
      id,
      displayMode === CARDS_SIDE && !columnTitles
        ? {
            ...changed,
            juiziTable: { ...changed.juiziTable, columnTitles: 'above' },
          }
        : changed,
    );
    // These two only show in the preview.
    if (
      displayMode !== settings.displayMode ||
      columnTitles !== settings.columnTitles
    ) {
      setPreviewing(true);
    }
  };
  const missingTitles = getColumns(data)
    .slice(1)
    .some(({ title }) => !title);
  const showTools = !pasting && !waiting;
  const isTable = settings.displayMode === TABLE;
  const hardToRead = !isReadable(
    isTable ? settings.headerColor : settings.cardColor,
  );

  return (
    <div {...frameProps(data, 'juizi-table--editing')}>
      <div className="juizi-table__inner">
        {showTools && (
          <div
            className="juizi-table-tools"
            role="group"
            aria-label={t(messages.canvasTools)}
          >
            {[
              [false, messages.editTable],
              [true, messages.preview],
            ].map(([value, label]) => (
              <button
                key={label.id}
                type="button"
                className="juizi-table-button"
                aria-pressed={previewing === value}
                onClick={() => setPreviewing(value)}
              >
                {t(label)}
              </button>
            ))}
            <button
              type="button"
              className="juizi-table-button juizi-table-button--apart"
              onClick={() => {
                setNotes([]);
                setPasting(true);
              }}
            >
              {t(messages.pasteAgain)}
            </button>
          </div>
        )}
        {pasting && !waiting && (
          <BlockPlaceholder blockClass="juizi-table">
            <PasteTable
              id={`juizi-table-${block}`}
              onTable={(result) =>
                hasContent(data.table) ? setWaiting(result) : applyTable(result)
              }
              onBack={() => setPasting(false)}
            />
          </BlockPlaceholder>
        )}
        {waiting && (
          <BlockPlaceholder blockClass="juizi-table">
            <p role="alert">
              {t(messages.replaceWarning, {
                columns: waiting.table.rows[0].cells.length,
                rows: waiting.table.rows.length - 1,
              })}
            </p>
            <div className="juizi-table-tools">
              <button
                type="button"
                className="juizi-table-button"
                // The safe answer has the focus.
                ref={(button) => button?.focus()}
                onClick={() => {
                  setWaiting(null);
                  setPasting(false);
                }}
              >
                {t(messages.replaceCancel)}
              </button>
              <button
                type="button"
                className="juizi-table-button juizi-table-button--danger"
                onClick={() => applyTable(waiting)}
              >
                {t(messages.replaceConfirm)}
              </button>
            </div>
          </BlockPlaceholder>
        )}
        <div role="status" className="juizi-table-notes">
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
        <EditHint isEditMode={hardToRead} tone="warning" live>
          {t(isTable ? messages.headerContrast : messages.cardContrast)}
        </EditHint>
        {previewing && <TableLayout data={data} blockId={block} />}
        {/* Kept while previewing: it also draws the sidebar. */}
        <div hidden={previewing}>
          <EditHint
            isEditMode={missingTitles && !data.table.hideHeaders}
            tone="warning"
          >
            {t(messages.noTitles)}
          </EditHint>
          <ColumnStrip data={data} />
          <BaseEdit
            {...props}
            data={toFormData(data)}
            blocksConfig={withEnhancer(blocksConfig, ({ intl }) =>
              tableSchema({ intl, data }),
            )}
            onChangeBlock={saveChange}
          />
        </div>
      </div>
    </div>
  );
};

export default TableEdit;
