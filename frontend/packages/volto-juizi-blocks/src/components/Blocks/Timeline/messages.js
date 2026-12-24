import { defineMessages } from 'react-intl';

// Timeline blocks: sidebar fields, and what editors see on the canvas.
export default defineMessages({
  introduction: {
    id: 'juizi-timeline-introduction',
    defaultMessage: 'Introduction',
  },
  layoutHelp: {
    id: 'juizi-timeline-layout-help',
    defaultMessage:
      'Alternating puts cards left and right of the line on wide screens. One side gives each card more room, for wide pictures or galleries. Phones always show one side.',
  },
  alternating: {
    id: 'juizi-timeline-alternating',
    defaultMessage: 'Alternating',
  },
  oneSide: { id: 'juizi-timeline-one-side', defaultMessage: 'One side' },
  barColor: {
    id: 'juizi-timeline-bar-color',
    defaultMessage: 'Colour of the date bars',
  },
  barColorHelp: {
    id: 'juizi-timeline-bar-color-help',
    defaultMessage:
      'Leave empty for the site’s usual colours. Any date can also have a colour of its own.',
  },
  dateBarColor: {
    id: 'juizi-timeline-date-bar-color',
    defaultMessage: 'Colour of this date’s bar',
  },
  dateBarColorHelp: {
    id: 'juizi-timeline-date-bar-color-help',
    defaultMessage: 'Leave empty to follow the rest of the timeline.',
  },
  backgroundHelp: {
    id: 'juizi-timeline-background-help',
    defaultMessage:
      'Behind the whole timeline. The heading, introduction and line follow it automatically, and cards stay light.',
  },
  date: { id: 'juizi-timeline-date', defaultMessage: 'Date or number' },
  dateHelp: {
    id: 'juizi-timeline-date-help',
    defaultMessage: 'Shown as you type it, such as 1992, 2008 – 2012 or 01.',
  },
  subtitle: {
    id: 'juizi-timeline-subtitle',
    defaultMessage: 'Small text above the title',
  },
  endHelp: {
    id: 'juizi-timeline-end-help',
    defaultMessage:
      'The timeline stops here. Blocks under this one are an ordinary part of the page. Every timeline needs an end, even at the bottom of the page.',
  },
  tools: {
    id: 'juizi-timeline-tools',
    defaultMessage: 'Edit or preview the timeline',
  },
  edit: { id: 'juizi-timeline-edit', defaultMessage: 'Edit timeline' },
  preview: { id: 'juizi-timeline-preview', defaultMessage: 'Preview' },
  startNoEnd: {
    id: 'juizi-timeline-start-no-end',
    defaultMessage:
      'This timeline has no end, so visitors see ordinary blocks and there is no preview. Add a Timeline end after the last card.',
  },
  startNested: {
    id: 'juizi-timeline-start-nested',
    defaultMessage:
      'A timeline only works directly on the page. Inside another block, such as columns, visitors see ordinary blocks.',
  },
  dateEmpty: {
    id: 'juizi-timeline-date-empty',
    defaultMessage:
      'Add a date and a title in the sidebar. The blocks under this one become its card.',
  },
  dateOutside: {
    id: 'juizi-timeline-date-outside',
    defaultMessage:
      'This date is outside a timeline. Move it under a Timeline start, or add one above it.',
  },
  dateNoEnd: {
    id: 'juizi-timeline-date-no-end',
    defaultMessage:
      'This timeline has no end. Add a Timeline end after its last card.',
  },
});
