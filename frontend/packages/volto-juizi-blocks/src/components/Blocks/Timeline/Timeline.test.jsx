import React from 'react';
import { screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import config from '@plone/volto/registry';
import { headingLevels } from '../_shared/headingLevel';
import { getFigureNumber } from '../Graph/data';
import { renderWithIntl } from '../_shared/testUtils';
import { WHOLE_PAGE } from '../_shared/page';
import { DateView, StartView } from './View';
import { withTimelines, wrapPageViews } from './pageViews';
import { dateSchema, startSchema } from './schema';
import {
  barColors,
  dateProblem,
  groupTimelines,
  seedTimeline,
  splitPage,
  timelineFrom,
  withSearchableText,
} from './model';

jest.mock('../_shared/BlockWrapper');
jest.mock('@plone/volto/components/theme/View/RenderBlocks', () => ({
  __esModule: true,
  default: ({ content }) => <p>{content.blocks_layout.items.join(' ')}</p>,
}));

const page = (...types) => ({
  '@id': '/history',
  blocks: Object.fromEntries(
    types.map((block, i) => [
      `b${i}`,
      typeof block === 'string'
        ? { '@type': block, ...(block === 'slate' && { plaintext: 'Text' }) }
        : block,
    ]),
  ),
  blocks_layout: { items: types.map((_, i) => `b${i}`) },
});
const start = (values) => ({ '@type': 'timelineStart', ...values });
const date = (values) => ({ '@type': 'timelineDate', ...values });

/** A start as the page draws it. */
const drawStart = (content, id = 'b0') => {
  const properties = groupTimelines(content);
  return renderWithIntl(
    <MemoryRouter>
      <StartView id={id} data={content.blocks[id]} properties={properties} />
    </MemoryRouter>,
  );
};

describe('Timeline model', () => {
  it('leaves a page without a start alone', () => {
    const content = page('slate', 'timelineEnd', 'slate');
    expect(groupTimelines(content)).toBe(content);
    expect(groupTimelines(undefined)).toBeUndefined();
  });

  it('gives each date the blocks up to the next marker', () => {
    const content = page(
      'slate',
      start(),
      'slate',
      date(),
      'slate',
      'image',
      date(),
      'timelineEnd',
      'slate',
    );
    const [before, timeline, after] = splitPage(content);
    expect(before.ids).toEqual(['b0']);
    expect(timeline.intro).toEqual(['b2']);
    expect(timeline.dates).toEqual([
      { id: 'b3', ids: ['b4', 'b5'] },
      { id: 'b6', ids: [] },
    ]);
    expect(after.ids).toEqual(['b8']);
    const grouped = groupTimelines(content);
    expect(grouped.blocks_layout.items).toEqual(['b0', 'b1', 'b8']);
    expect(grouped[WHOLE_PAGE]).toBe(content);
    // The page itself isn't touched
    expect(content.blocks_layout.items).toHaveLength(9);
  });

  it('is no timeline without an end of its own', () => {
    const content = page(
      start(),
      date(),
      'slate',
      start(),
      date(),
      'timelineEnd',
    );
    expect(timelineFrom(content, 'b0')).toBeUndefined();
    expect(groupTimelines(content).blocks_layout.items).toEqual([
      'b0',
      'b1',
      'b2',
      'b3',
    ]);
  });

  it('tells the editor what is wrong with a date, once', () => {
    const content = page(
      date(),
      start(),
      date(),
      'timelineEnd',
      date(),
      start(),
      date(),
      date(),
      'slate',
    );
    expect(
      ['b0', 'b2', 'b4', 'b6', 'b7'].map((id) => dateProblem(content, id)),
    ).toEqual(['outside', null, 'outside', null, 'noEnd']);
  });

  it('adds a date, text and an end to a new start, once', () => {
    let n = 0;
    const newId = () => `new${++n}`;
    const seeded = seedTimeline(page('slate', start(), 'slate'), 'b1', newId);
    expect(seeded.blocks_layout.items).toEqual([
      'b0',
      'b1',
      'new1',
      'new2',
      'new3',
      'b2',
    ]);
    expect(seeded.blocks.b1.displayMode).toBe('alternating');
    const again = seedTimeline(seeded, 'b1', newId);
    expect(again.blocks_layout.items).toHaveLength(6);
  });

  it("uses a date's colour, then the timeline's, then the site's in turn", () => {
    const dates = (color) =>
      page(
        start({ barColor: color }),
        date({ barColor: 'var(--gold)' }),
        date(),
        'timelineEnd',
      );
    const bar = (content, id) => barColors(content, id)['--timeline-bar'];
    expect(bar(dates('var(--green)'), 'b1')).toBe('var(--gold)');
    expect(bar(dates('var(--green)'), 'b2')).toBe('var(--green)');
    expect(bar(dates(), 'b2')).toBe('var(--juizi-timeline-bar-2)');
    expect(barColors(dates(), 'b1')['--timeline-bar-text']).toBe(
      'var(--gold-foreground)',
    );
  });

  it('gives search the texts', () => {
    expect(
      withSearchableText(['date', 'title'])({ date: '1992', title: 'Born' })
        .searchableText,
    ).toBe('1992 Born');
  });
});

describe('Timeline on the page', () => {
  const content = (values) =>
    page(
      start({ title: 'Our history', ...values }),
      date({ date: '1992', subtitle: 'Alexandra', title: 'Beginnings' }),
      'slate',
      date(),
      { '@type': 'slate', plaintext: '' },
      date({ date: '2008 – 2012' }),
      'timelineEnd',
    );

  it('draws the cards in order, and leaves out empty ones', () => {
    drawStart(content());
    expect(screen.getByRole('region', { name: 'Our history' })).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(
      screen.getByRole('heading', {
        level: 3,
        name: '1992 Alexandra Beginnings',
      }),
    ).toBeTruthy();
    expect(screen.getByText('b2')).toBeTruthy();
  });

  it('uses the background colour and padding chosen', () => {
    const { container, unmount } = drawStart(content());
    const section = () => container.querySelector('.juizi-timeline');
    expect(section().className).toContain('juizi-timeline--pad-top-default');
    expect(section().getAttribute('style')).toBeNull();
    unmount();
    const { container: coloured } = drawStart(
      content({
        backgroundColor: '#25346f',
        paddingTop: 'none',
        paddingBottom: 'spacious',
      }),
    );
    const { className, style } = coloured.querySelector('.juizi-timeline');
    expect(className).toContain('juizi-timeline--pad-top-none');
    expect(className).toContain('juizi-timeline--pad-bottom-spacious');
    expect(className).toContain('bg-dark');
    expect(style.color).toBe('rgb(255, 255, 255)');
  });

  it('without an end, shows its texts as ordinary ones', () => {
    const { container } = drawStart(page(start({ title: 'Loose' }), date()));
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Loose');
    expect(container.querySelector('.juizi-timeline')).toBeNull();
  });

  it('draws a loose date as a heading', () => {
    const loose = page(date({ date: '1992' }));
    renderWithIntl(
      <DateView id="b0" data={loose.blocks.b0} properties={loose} />,
    );
    expect(screen.getByRole('heading').textContent).toContain('1992');
  });
});

describe('Blocks in a card know the whole page', () => {
  const content = page(
    { '@type': 'title' },
    { '@type': 'graphBlock' },
    start({ title: 'History' }),
    date({ date: '1992' }),
    { '@type': 'graphBlock' },
    'timelineEnd',
  );

  it('for heading levels and figure numbers', () => {
    const card = {
      ...groupTimelines(content),
      blocks_layout: { items: ['b4'] },
    };
    expect(getFigureNumber(card, 'b4')).toBe(2);
    expect(headingLevels(card, 'b4', { designedItem: 6 }).item).toBe(4);
  });
});

describe('Page views', () => {
  it('get the grouped page, once, and keep their name', () => {
    const View = ({ content }) => <i>{content.blocks_layout.items.length}</i>;
    View.displayName = 'NewsItemView';
    const Wrapped = withTimelines(View);
    expect(Wrapped.displayName).toBe('NewsItemView');
    expect(withTimelines(Wrapped)).toBe(Wrapped);
    renderWithIntl(<Wrapped content={page(start(), date(), 'timelineEnd')} />);
    expect(screen.getByText('1')).toBeTruthy();
  });

  it('are all wrapped, and only once', () => {
    const Default = () => null;
    const News = () => null;
    config.views = {
      defaultView: Default,
      contentTypesViews: { 'News Item': News },
      layoutViews: {},
    };
    expect(wrapPageViews('stack')).toBe('stack');
    const { defaultView } = config.views;
    expect(defaultView).not.toBe(Default);
    expect(config.views.contentTypesViews['News Item']).not.toBe(News);
    wrapPageViews();
    expect(config.views.defaultView).toBe(defaultView);
  });
});

describe('Sidebar', () => {
  it('lists only fields that exist', () => {
    [startSchema(), dateSchema()].forEach(({ fieldsets, properties }) =>
      expect(fieldsets.flatMap(({ fields }) => fields).sort()).toEqual(
        Object.keys(properties).sort(),
      ),
    );
  });
});
