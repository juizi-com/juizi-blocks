import {
  OWN_RESTRICTED,
  blockToggleState,
  groupBlocks,
  isRestricted,
  setBlockGroups,
  setBlockToggle,
  wrapBlocksRestricted,
} from './toggles';

const none = { disabled_blocks: [], enabled_blocks: [] };
const oncePerPage = ({ properties }) => properties.hasTitle;

describe('blockToggleState', () => {
  it('is on by default unless the block restricts itself', () => {
    expect(blockToggleState('teaser', {}, none)).toMatchObject({
      on: true,
      defaultOn: true,
      contextual: false,
      locked: false,
    });
    expect(blockToggleState('hero', { restricted: true }, none)).toMatchObject({
      on: false,
      defaultOn: false,
    });
    expect(
      blockToggleState('eventMetadata', { restricted: oncePerPage }, none),
    ).toMatchObject({ on: true, contextual: true });
  });

  it('follows the dashboard lists', () => {
    const lists = { disabled_blocks: ['teaser'], enabled_blocks: ['hero'] };
    expect(blockToggleState('teaser', {}, lists).on).toBe(false);
    expect(blockToggleState('hero', { restricted: true }, lists).on).toBe(true);
  });

  it('keeps locked blocks on', () => {
    const lists = { disabled_blocks: ['slate', 'title'], enabled_blocks: [] };
    ['slate', 'description', 'image', 'title'].forEach((id) => {
      expect(blockToggleState(id, {}, lists)).toMatchObject({
        on: true,
        locked: true,
      });
    });
  });

  it('reads the own value from a wrapped block', () => {
    const blocksConfig = { hero: { restricted: true } };
    wrapBlocksRestricted(blocksConfig, () => none);
    expect(blockToggleState('hero', blocksConfig.hero, none).defaultOn).toBe(
      false,
    );
  });

  it('reads a restricted reassigned after the wrapping, not the kept one', () => {
    // A site's config replacing a wrapped block's `restricted` (such as
    // `leadimage.restricted = false`) before it's wrapped again: the
    // dashboard must not show the old value (it differed between the
    // server's page and the browser's first render).
    const blocksConfig = { leadimage: { restricted: () => true } };
    wrapBlocksRestricted(blocksConfig, () => none);
    blocksConfig.leadimage.restricted = false;
    expect(
      blockToggleState('leadimage', blocksConfig.leadimage, none),
    ).toMatchObject({ contextual: false, defaultOn: true });

    wrapBlocksRestricted(blocksConfig, () => none);
    expect(blocksConfig.leadimage[OWN_RESTRICTED]).toBe(false);
    expect(
      blockToggleState('leadimage', blocksConfig.leadimage, none).contextual,
    ).toBe(false);
  });
});

describe('setBlockToggle', () => {
  it('stores only departures from the default', () => {
    let lists = setBlockToggle(none, 'teaser', false, true);
    expect(lists).toEqual({ disabled_blocks: ['teaser'], enabled_blocks: [] });
    lists = setBlockToggle(lists, 'teaser', true, true);
    expect(lists).toEqual(none);
    lists = setBlockToggle(lists, 'hero', true, false);
    expect(lists).toEqual({ disabled_blocks: [], enabled_blocks: ['hero'] });
    lists = setBlockToggle(lists, 'hero', false, false);
    expect(lists).toEqual(none);
  });

  it('keeps the group limits', () => {
    const lists = { ...none, block_groups: { teaser: ['editors'] } };
    expect(setBlockToggle(lists, 'teaser', false, true).block_groups).toEqual({
      teaser: ['editors'],
    });
  });

  it('leaves other entries alone, including unregistered blocks', () => {
    const lists = { disabled_blocks: ['gone'], enabled_blocks: ['old'] };
    expect(setBlockToggle(lists, 'teaser', false, true)).toEqual({
      disabled_blocks: ['gone', 'teaser'],
      enabled_blocks: ['old'],
    });
  });
});

describe('isRestricted', () => {
  const args = { properties: { hasTitle: true } };

  it('switches blocks off and back on', () => {
    expect(isRestricted('teaser', false, none, args)).toBe(false);
    expect(
      isRestricted(
        'teaser',
        false,
        { ...none, disabled_blocks: ['teaser'] },
        args,
      ),
    ).toBe(true);
    expect(isRestricted('hero', true, none, args)).toBe(true);
    expect(
      isRestricted('hero', true, { ...none, enabled_blocks: ['hero'] }, args),
    ).toBe(false);
  });

  it('keeps a contextual constraint while switched on', () => {
    expect(isRestricted('title', oncePerPage, none, args)).toBe(true);
    expect(
      isRestricted('title', oncePerPage, none, {
        properties: { hasTitle: false },
      }),
    ).toBe(false);
    expect(
      isRestricted('x', oncePerPage, { ...none, enabled_blocks: ['x'] }, args),
    ).toBe(true);
  });

  it('never switches off a locked block', () => {
    expect(
      isRestricted(
        'slate',
        false,
        { ...none, disabled_blocks: ['slate'] },
        args,
      ),
    ).toBe(false);
  });
});

describe('setBlockGroups', () => {
  it('stores groups and drops the entry for everybody', () => {
    let lists = setBlockGroups(none, 'teaser', ['editors']);
    expect(lists.block_groups).toEqual({ teaser: ['editors'] });
    lists = setBlockGroups(lists, 'hero', ['marketing']);
    lists = setBlockGroups(lists, 'teaser', []);
    expect(lists).toEqual({ ...none, block_groups: { hero: ['marketing'] } });
  });
});

describe('isRestricted with groups', () => {
  const lists = {
    ...none,
    enabled_blocks: ['hero'],
    block_groups: {
      teaser: ['editors', 'Site Administrators'],
      hero: ['editors'],
      title: ['editors'],
    },
  };
  const member = (...ids) => ({
    user: { groups: { items: ids.map((id) => ({ id, title: id })) } },
  });

  it('offers a limited block only to members of its groups', () => {
    expect(isRestricted('teaser', false, lists, member('editors'))).toBe(false);
    expect(
      isRestricted('teaser', false, lists, member('Site Administrators')),
    ).toBe(false);
    expect(isRestricted('teaser', false, lists, member('marketing'))).toBe(
      true,
    );
    expect(isRestricted('hero', true, lists, member('editors'))).toBe(false);
    expect(isRestricted('hero', true, lists, member())).toBe(true);
  });

  it('hides a limited block until the user has loaded', () => {
    expect(isRestricted('teaser', false, lists, {})).toBe(true);
    expect(isRestricted('teaser', false, lists, undefined)).toBe(true);
  });

  it('offers blocks without groups to everybody', () => {
    expect(isRestricted('image', false, lists, {})).toBe(false);
    expect(isRestricted('other', false, lists, member('marketing'))).toBe(
      false,
    );
  });

  it('ignores groups on locked blocks', () => {
    expect(isRestricted('title', () => false, lists, member('marketing'))).toBe(
      false,
    );
  });
});

describe('wrapBlocksRestricted', () => {
  it('wraps every block once and picks up blocks added later', () => {
    const blocksConfig = {
      teaser: { restricted: false },
      hero: { restricted: true },
    };
    let lists = none;
    wrapBlocksRestricted(blocksConfig, () => lists);
    const wrapper = blocksConfig.teaser.restricted;
    wrapBlocksRestricted(blocksConfig, () => lists);
    expect(blocksConfig.teaser.restricted).toBe(wrapper);
    expect(blocksConfig.hero[OWN_RESTRICTED]).toBe(true);

    lists = { disabled_blocks: ['teaser'], enabled_blocks: ['hero'] };
    expect(blocksConfig.teaser.restricted({})).toBe(true);
    expect(blocksConfig.hero.restricted({})).toBe(false);

    blocksConfig.late = {};
    wrapBlocksRestricted(blocksConfig, () => lists);
    expect(typeof blocksConfig.late.restricted).toBe('function');
    expect(blocksConfig.late.restricted({})).toBe(false);
  });
});

describe('groupBlocks', () => {
  it('groups like the chooser with the Juizi group first', () => {
    const groups = groupBlocks(
      {
        slate: { title: 'Text', group: 'text' },
        teaser: { title: 'Teaser', group: 'common' },
        juiziHero: { title: 'Hero', group: 'juizi' },
        contentRow: { title: 'Content Row', group: 'juizi' },
        custom: { title: 'Custom', group: 'extras' },
        ungrouped: { title: 'Ungrouped' },
      },
      [
        { id: 'mostUsed', title: 'Most used' },
        { id: 'juizi', title: 'Juizi' },
        { id: 'text', title: 'Text' },
        { id: 'common', title: 'Common' },
      ],
    );
    expect(groups.map((g) => g.title)).toEqual([
      'Juizi',
      'Text',
      'Common',
      'Extras',
      'Other',
    ]);
    expect(groups[0].blocks.map((b) => b.id)).toEqual([
      'contentRow',
      'juiziHero',
    ]);
  });
});
