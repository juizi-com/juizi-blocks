/**
 * The sidebar of a table with a display style, and how its fields map to
 * what's saved: each column's two fields (`column__<key>__group` and
 * `column__<key>__text`) are saved together under `columns`.
 */
import { getBlockColorList, getColorChoices } from '../../config/colors';
import { getOptionalPaddingProperties } from '../../components/Blocks/_shared/choices';
import { translator } from '../../components/Blocks/_shared/i18n';
import shared from '../../components/Blocks/_shared/messages';
import {
  BLOCK_ID,
  CARDS_SIDE,
  CARDS_TOP,
  TABLE,
  getColumns,
  getSettings,
} from './model';
import messages from './messages';

const PREFIX = 'column__';
const COLUMN_FIELD = /^column__(.*)__(group|text)$/;
const columnField = (key, field) => `${PREFIX}${key}__${field}`;

const SETTINGS = [
  'displayMode',
  'columnTitles',
  'headerColor',
  'cardColor',
  'stripes',
  'backgroundColor',
  'paddingTop',
  'paddingBottom',
];

/** The block as Volto's sidebar form edits it: our fields side by side with
 * its own, instead of inside `juiziTable`. */
export const toFormData = (data) => {
  const { juiziTable = {}, ...formData } = data;
  const { columns = {}, ...settings } = juiziTable;
  Object.assign(formData, settings);
  Object.entries(columns).forEach(([key, details]) => {
    Object.entries(details).forEach(([field, value]) => {
      formData[columnField(key, field)] = value;
    });
  });
  return formData;
};

export const fromFormData = (formData) => {
  const data = {};
  const settings = {};
  const columns = {};
  Object.entries(formData).forEach(([id, value]) => {
    const match = COLUMN_FIELD.exec(id);
    if (!match && !SETTINGS.includes(id)) {
      data[id] = value;
      return;
    }
    if (value === undefined || value === null || value === '') return;
    if (match) columns[match[1]] = { ...columns[match[1]], [match[2]]: value };
    else settings[id] = value;
  });
  if (Object.keys(columns).length) settings.columns = columns;
  return { ...data, juiziTable: settings };
};

export const displayModeField = (t, description) => ({
  title: t(shared.displayStyle),
  ...(description ? { description } : {}),
  choices: [
    [TABLE, t(messages.styleTable)],
    [CARDS_TOP, t(messages.styleCardsTop)],
    [CARDS_SIDE, t(messages.styleCardsSide)],
  ],
  // Only an older table can go without one.
  noValueOption: !!description,
  isClearable: !!description,
});

export const tableSchema = ({ intl, data }) => {
  const t = translator(intl);
  const { displayMode } = getSettings(data);
  const isTable = displayMode === TABLE;
  const isSide = displayMode === CARDS_SIDE;
  const colors = getColorChoices(getBlockColorList(BLOCK_ID));
  const columns = getColumns(data);
  const properties = {
    displayMode: displayModeField(t),
    columnTitles: {
      title: t(messages.columnTitles),
      choices: [
        ['above', t(messages.columnTitlesAbove)],
        ['inside', t(messages.columnTitlesInside)],
      ],
      noValueOption: false,
      isClearable: false,
    },
    headerColor: {
      title: t(isTable ? messages.headerColor : messages.lineColor),
      description: t(
        isTable ? messages.headerColorHelp : messages.lineColorHelp,
      ),
      widget: 'select',
      choices: colors,
    },
    cardColor: {
      title: t(messages.cardColor),
      description: t(messages.cardColorHelp),
      widget: 'select',
      choices: colors,
    },
    stripes: { title: t(messages.stripes), type: 'boolean' },
    backgroundColor: {
      title: t(shared.backgroundColor),
      widget: 'select',
      choices: [['transparent', t(shared.none)], ...colors],
    },
    ...getOptionalPaddingProperties(t),
  };
  const columnFieldsets = columns.map(({ key, title }, index) => {
    const text = columnField(key, 'text');
    const group = columnField(key, 'group');
    properties[text] = {
      title: t(messages.columnText),
      description: t(messages.columnTextHelp),
      widget: 'richtext',
    };
    properties[group] = {
      title: t(messages.columnGroup),
      description: t(messages.columnGroupHelp),
    };
    return {
      id: `column_${key}`,
      title: title
        ? t(messages.columnPanel, { name: title })
        : t(messages.columnUntitled, { number: index + 1 }),
      // Row titles on top of the cards leave no room above the columns.
      fields: displayMode === CARDS_TOP ? [text] : [text, group],
    };
  });
  return {
    title: t(messages.sidebarTitle),
    fieldsets: [
      {
        id: 'default',
        title: 'Default',
        fields: ['displayMode', ...(isSide ? ['columnTitles'] : [])],
      },
      ...columnFieldsets,
      {
        id: 'juizi_table_colours',
        title: t(messages.coloursPanel),
        fields: isTable
          ? ['headerColor', 'stripes']
          : ['cardColor', ...(isSide ? ['headerColor'] : [])],
      },
      {
        id: 'juizi_background',
        title: t(shared.backgroundSpacing),
        fields: ['backgroundColor', 'paddingTop', 'paddingBottom'],
      },
    ],
    properties,
    required: [],
  };
};
