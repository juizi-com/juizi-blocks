/**
 * Three marker blocks turn part of a page into a timeline: a start, a date for
 * each card, and an end. They hold no other blocks: a card is whatever sits
 * between its date and the next marker.
 */
import {
  getBlocksFieldname,
  getBlocksLayoutFieldname,
} from '@plone/volto/helpers/Blocks/Blocks';
import { getColorTextStyle } from '../../../config/colors';
import { WHOLE_PAGE, wholePage } from '../_shared/page';

export const START = 'timelineStart';
export const DATE = 'timelineDate';
export const END = 'timelineEnd';

export const getLayout = (content) =>
  content?.[getBlocksLayoutFieldname(content || {})]?.items || [];

export const getBlock = (content, id) =>
  content?.[getBlocksFieldname(content || {})]?.[id];

const typeOf = (content, id) => getBlock(content, id)?.['@type'];

/** The page with only these blocks in its layout, for a renderer. The whole
 * page goes along (_shared/page.js). */
export const withOnly = (content, ids) => {
  const page = wholePage(content);
  const field = getBlocksLayoutFieldname(page);
  return {
    ...page,
    [WHOLE_PAGE]: page,
    [field]: { ...page[field], items: ids },
  };
};

const isEmptyText = (block) =>
  block?.['@type'] === 'slate' && !(block.plaintext || '').trim();

/**
 * Whether the start at this position has an end of its own: one that comes
 * before any other start. Without it there is no timeline.
 */
const isClosed = (content, position) =>
  getLayout(content)
    .slice(position + 1)
    .map((id) => typeOf(content, id))
    .find((type) => type === START || type === END) === END;

/**
 * The page in order: runs of ordinary blocks (`{ ids }`), and timelines
 * (`{ start, intro, dates: [{ id, ids }], members }`). The blocks of a start
 * without an end are ordinary blocks.
 */
export const splitPage = (content) => {
  const parts = [];
  let timeline = null;
  getLayout(content).forEach((id, position) => {
    const type = typeOf(content, id);
    if (type === START && isClosed(content, position)) {
      timeline = { start: id, intro: [], dates: [], members: [] };
      parts.push(timeline);
      return;
    }
    if (timeline) {
      timeline.members.push(id);
      if (type === END) {
        timeline = null;
      } else if (type === DATE) {
        timeline.dates.push({ id, ids: [] });
      } else if (!isEmptyText(getBlock(content, id))) {
        (timeline.dates.at(-1)?.ids || timeline.intro).push(id);
      }
      return;
    }
    const last = parts.at(-1);
    if (last?.ids) last.ids.push(id);
    else parts.push({ ids: [id] });
  });
  return parts;
};

export const timelineFrom = (content, startId) =>
  splitPage(content).find(({ start }) => start === startId);

/**
 * The page as its renderer gets it: the blocks of a finished timeline are
 * left out of the layout, as its start draws them. A page without a finished
 * timeline is returned as it is.
 */
export const groupTimelines = (content) => {
  const inTimelines = new Set(
    splitPage(content).flatMap(({ members = [] }) => members),
  );
  return inTimelines.size
    ? withOnly(
        content,
        getLayout(content).filter((id) => !inTimelines.has(id)),
      )
    : content;
};

/**
 * What's wrong with where a date sits, if anything: 'outside' any timeline,
 * or 'noEnd' for the last date of a timeline without an end (only the last,
 * as that's where the end is missing).
 */
export const dateProblem = (content, id) => {
  if (splitPage(content).some(({ members }) => members?.includes(id))) {
    return null;
  }
  const items = getLayout(content);
  const position = items.indexOf(id);
  const isMarker = (other) =>
    [START, DATE, END].includes(typeOf(content, other));
  const before = items
    .slice(0, position)
    .filter((other) => [START, END].includes(typeOf(content, other)))
    .at(-1);
  if (!before || typeOf(content, before) === END) return 'outside';
  const next = items.slice(position + 1).find(isMarker);
  return next && typeOf(content, next) === DATE ? null : 'noEnd';
};

export const hasHeading = ({ date, subtitle, title } = {}) =>
  [date, subtitle, title].some((value) => `${value ?? ''}`.trim());

/**
 * A new start brings its first date, a text block and an end with it, unless
 * a date or an end already follows (a start put back after it was deleted).
 */
export const seedTimeline = (content, startId, newId) => {
  const blocksField = getBlocksFieldname(content);
  const layoutField = getBlocksLayoutFieldname(content);
  const items = getLayout(content);
  const at = items.indexOf(startId);
  const next = items
    .slice(at + 1)
    .map((id) => typeOf(content, id))
    .find((type) => [START, DATE, END].includes(type));
  const added = [DATE, END].includes(next)
    ? []
    : [DATE, 'slate', END].map((type) => [newId(), { '@type': type }]);
  return {
    ...content,
    [blocksField]: {
      ...content[blocksField],
      [startId]: {
        ...getBlock(content, startId),
        displayMode: 'alternating',
      },
      ...Object.fromEntries(added),
    },
    [layoutField]: {
      ...content[layoutField],
      items: [
        ...items.slice(0, at + 1),
        ...added.map(([id]) => id),
        ...items.slice(at + 1),
      ],
    },
  };
};

const hasColor = (value) => !!value && value !== 'transparent';

/**
 * The colours of a date's bar: its own colour, else the one chosen for the
 * whole timeline, else the site's three (--juizi-timeline-bar-1 to -3) in
 * turn.
 */
export const barColors = (content, id) => {
  const timeline = splitPage(content).find(({ members }) =>
    members?.includes(id),
  );
  const color = [
    getBlock(content, id)?.barColor,
    getBlock(content, timeline?.start)?.barColor,
  ].find(hasColor);
  if (color) {
    return {
      '--timeline-bar': color,
      '--timeline-bar-text': getColorTextStyle(color).color,
    };
  }
  const position = timeline?.dates.findIndex((date) => date.id === id) ?? 0;
  const turn = (Math.max(position, 0) % 3) + 1;
  return {
    '--timeline-bar': `var(--juizi-timeline-bar-${turn})`,
    '--timeline-bar-text': `var(--juizi-timeline-bar-${turn}-text)`,
  };
};

/** Search finds a marker by these texts: Volto's own indexing doesn't know
 * the block's fields. */
export const withSearchableText = (fields) => (data) => ({
  ...data,
  searchableText: fields
    .map((field) => data[field])
    .filter(Boolean)
    .join(' '),
});
