/**
 * Timeline start, Timeline date and Timeline end: see README.md.
 */
import clockSVG from '@plone/volto/icons/clock.svg';
import topSVG from '@plone/volto/icons/circle-top.svg';
import bottomSVG from '@plone/volto/icons/circle-bottom.svg';
import { TIMELINE_GROUP } from '../../../config/group';
import { DateEdit, EndEdit, StartEdit } from './Edit';
import { DateView, EndView, StartView } from './View';
import { dateSchema, endSchema, startSchema } from './schema';
import { DATE, END, START } from './model';
import './style.scss';

const shared = { group: TIMELINE_GROUP, sidebarTab: 1 };

const timelineBlocks = [
  {
    ...shared,
    id: START,
    title: 'Timeline start',
    description:
      'Begins a timeline: its heading, layout, colours and spacing. Brings a first date and an end with it.',
    icon: topSVG,
    view: StartView,
    edit: StartEdit,
    juiziSchema: startSchema,
    // Its colour list serves the dates too.
    usesColors: true,
  },
  {
    ...shared,
    id: DATE,
    title: 'Timeline date',
    description:
      'Begins a card in a timeline. The blocks under it, up to the next date, are what the card shows.',
    icon: clockSVG,
    view: DateView,
    edit: DateEdit,
    juiziSchema: dateSchema,
  },
  {
    ...shared,
    id: END,
    title: 'Timeline end',
    description: 'Ends a timeline. Every timeline needs one.',
    icon: bottomSVG,
    view: EndView,
    edit: EndEdit,
    juiziSchema: endSchema,
  },
];

export default timelineBlocks;
