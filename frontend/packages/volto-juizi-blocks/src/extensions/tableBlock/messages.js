import { defineMessages } from 'react-intl';

export default defineMessages({
  // The start screen
  startPrompt: {
    id: 'juizi-table-start',
    defaultMessage: 'How would you like to start your table?',
  },
  startEmpty: {
    id: 'juizi-table-start-empty',
    defaultMessage: 'Start with an empty table',
  },
  startEmptyHelp: {
    id: 'juizi-table-start-empty-help',
    defaultMessage:
      'Type straight into it, and add rows and columns as you go.',
  },
  startPaste: {
    id: 'juizi-table-start-paste',
    defaultMessage: 'Paste from Word or Excel',
  },
  startPasteHelp: {
    id: 'juizi-table-start-paste-help',
    defaultMessage: 'Copy a table you already have and paste it here.',
  },
  startNote: {
    id: 'juizi-table-start-note',
    defaultMessage:
      'You can edit everything afterwards, whichever way you start.',
  },
  // Pasting
  pasteLabel: {
    id: 'juizi-table-paste-label',
    defaultMessage:
      'Copy your table in Word or Excel, click in this box and paste (Ctrl+V, or Cmd+V on a Mac).',
  },
  pasteBack: { id: 'juizi-table-paste-back', defaultMessage: 'Go back' },
  pasteNoTable: {
    id: 'juizi-table-paste-no-table',
    defaultMessage:
      "That wasn't a table. In Word or Excel, select the whole table, copy it, and paste it here again.",
  },
  pasteAgain: {
    id: 'juizi-table-paste-again',
    defaultMessage: 'Paste a new version',
  },
  replaceWarning: {
    id: 'juizi-table-replace-warning',
    defaultMessage:
      'Replace the table on this page with the one you pasted ({columns} columns, {rows} rows)? The text in it now will be replaced.',
  },
  replaceConfirm: {
    id: 'juizi-table-replace-confirm',
    defaultMessage: 'Replace the table',
  },
  replaceCancel: {
    id: 'juizi-table-replace-cancel',
    defaultMessage: 'Keep the table I have',
  },
  pasted: {
    id: 'juizi-table-pasted',
    defaultMessage: 'Table added: {columns} columns and {rows} rows.',
  },
  pastedGroups: {
    id: 'juizi-table-pasted-groups',
    defaultMessage:
      'The merged heading at the top is now the heading above its columns.',
  },
  pastedExplanations: {
    id: 'juizi-table-pasted-explanations',
    defaultMessage:
      "Text under the column titles is now each column's explanation. You can change it in the sidebar.",
  },
  pastedMerged: {
    id: 'juizi-table-pasted-merged',
    defaultMessage:
      'Merged cells were split, with their text repeated in each. Please check them.',
  },
  pastedLost: {
    id: 'juizi-table-pasted-lost',
    defaultMessage:
      "These columns aren't in the new table, so their headings and explanations were removed: {names}.",
  },
  // Above the table, while editing
  editTable: { id: 'juizi-table-edit', defaultMessage: 'Edit the table' },
  preview: { id: 'juizi-table-preview', defaultMessage: 'Preview' },
  canvasTools: {
    id: 'juizi-table-canvas-tools',
    defaultMessage: 'Edit or preview the table',
  },
  hasExplanation: {
    id: 'juizi-table-has-explanation',
    defaultMessage: 'Has an explanation',
  },
  noTitles: {
    id: 'juizi-table-no-titles',
    defaultMessage:
      'Fill in the top row: it holds the column titles, and visitors need them to follow the table.',
  },
  headerContrast: {
    id: 'juizi-table-header-contrast',
    defaultMessage:
      'The column titles are hard to read on this colour. Choose a darker or lighter one.',
  },
  cardContrast: {
    id: 'juizi-table-card-contrast',
    defaultMessage:
      'The text is hard to read on this card colour. Choose a darker or lighter one.',
  },
  // For visitors
  about: { id: 'juizi-table-about', defaultMessage: 'About {name}' },
  // The sidebar
  sidebarTitle: { id: 'juizi-table-title', defaultMessage: 'Table' },
  displayHelpClassic: {
    id: 'juizi-table-display-help-classic',
    defaultMessage:
      'Optional. This table looks as it always has until you choose a style.',
  },
  styleTable: { id: 'juizi-table-style-table', defaultMessage: 'Table' },
  styleCardsTop: {
    id: 'juizi-table-style-cards-top',
    defaultMessage: 'Cards, row title on top',
  },
  styleCardsSide: {
    id: 'juizi-table-style-cards-side',
    defaultMessage: 'Cards, row title at the side',
  },
  columnTitles: {
    id: 'juizi-table-column-titles',
    defaultMessage: 'Column titles',
  },
  columnTitlesAbove: {
    id: 'juizi-table-column-titles-above',
    defaultMessage: 'Once, above the columns',
  },
  columnTitlesInside: {
    id: 'juizi-table-column-titles-inside',
    defaultMessage: 'Inside every card',
  },
  columnPanel: {
    id: 'juizi-table-column-panel',
    defaultMessage: 'Column: {name}',
  },
  columnUntitled: {
    id: 'juizi-table-column-untitled',
    defaultMessage: 'Column {number} (no title yet)',
  },
  columnText: {
    id: 'juizi-table-column-text',
    defaultMessage: 'Explanation',
  },
  columnTextHelp: {
    id: 'juizi-table-column-text-help',
    defaultMessage:
      'Optional. Visitors open it with an information button beside the column title.',
  },
  columnGroup: {
    id: 'juizi-table-column-group',
    defaultMessage: 'Heading above this column',
  },
  columnGroupHelp: {
    id: 'juizi-table-column-group-help',
    defaultMessage:
      'Optional. Give columns next to each other the same heading and they share it.',
  },
  coloursPanel: { id: 'juizi-table-colours', defaultMessage: 'Colours' },
  headerColor: {
    id: 'juizi-table-header-colour',
    defaultMessage: 'Column title colour',
  },
  headerColorHelp: {
    id: 'juizi-table-header-colour-help',
    defaultMessage:
      'Behind the column titles. The lines and shaded rows are a light tint of it.',
  },
  lineColor: { id: 'juizi-table-line-colour', defaultMessage: 'Line colour' },
  lineColorHelp: {
    id: 'juizi-table-line-colour-help',
    defaultMessage: 'The line under a heading that several columns share.',
  },
  cardColor: { id: 'juizi-table-card-colour', defaultMessage: 'Card colour' },
  cardColorHelp: {
    id: 'juizi-table-card-colour-help',
    defaultMessage: 'The text colour follows, so it stays readable.',
  },
  stripes: {
    id: 'juizi-table-stripes',
    defaultMessage: 'Shade every other row',
  },
  // The dashboard's switch
  switchTitle: {
    id: 'juizi-table-switch',
    defaultMessage: 'Juizi options for tables',
  },
  switchHelp: {
    id: 'juizi-table-switch-help',
    defaultMessage:
      "Pasting from Word and Excel, card layouts, column explanations and colours. Switched off, the block is Volto's own again and tables made with these options show as plain tables.",
  },
});
