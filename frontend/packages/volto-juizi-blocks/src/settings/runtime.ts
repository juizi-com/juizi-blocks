/**
 * Applies the Juizi Blocks settings to the running app.
 *
 * Block schemas, views and Volto Light Theme read colours and themes
 * synchronously (from `config` or plain function calls), not from Redux, so
 * the saved settings are copied into module state and `config` at three
 * points, all before anything renders with them:
 *
 * - server: when the SSR asyncPropsExtender has fetched the settings;
 * - browser: at startup, from the Redux state the server serialised into
 *   `window.__data` (so hydration sees exactly what the server rendered);
 * - browser: whenever the settings change afterwards (dashboard save).
 *
 * The settings are site-wide, so sharing this state between concurrent SSR
 * requests is fine.
 *
 * Nothing here takes effect until the backend says juizi.blocks is installed
 * on the site (`setInstalled`): the frontend add-on can be deployed before
 * the add-on is installed in Site Setup → Add-ons. Until then the Juizi
 * blocks are left out of the block chooser, the dashboard is not listed, the
 * site's own themes are kept and older blocks are not converted. Blocks
 * already on pages keep rendering.
 */
import config from '@plone/volto/registry';
import { DEFAULT_COLOR_CONFIG } from './constants';
import {
  getBlockColors,
  getBlockDefaultTheme,
  getBlockThemes,
  toColorTuples,
  toVltTheme,
} from './helpers';
import { wrapBlocksRestricted } from './toggles';
import type { BlockLists } from './toggles';
import type { ColorConfig, JuiziBlocksSettings } from './types';

type ColorTuple = [string, string, 'dark' | 'light'];

let blockLists: BlockLists = {
  disabled_blocks: [],
  enabled_blocks: [],
  block_groups: {},
};
let colorConfig: ColorConfig = DEFAULT_COLOR_CONFIG;
let themedBlocks: string[] = [];
let juiziBlockIds: string[] = [];
let installed = false;
let blockExtensions: BlockExtension[] = [];

/** Juizi additions to another add-on's (or Volto's) block with a switch of
 * their own in the dashboard. Off until a site switches them on, so an update
 * never changes how a block it already uses works. */
export type BlockExtension = {
  /** Kept in `enabled_blocks` when switched on, so it must be a valid
   * block id that no block uses. */
  id: string;
  blockType: string;
  /** The block chooser group the block moves to while the extension is on. */
  group?: string;
  /** Messages (defineMessages) for the switch. */
  title: { id: string; defaultMessage: string };
  description?: { id: string; defaultMessage: string };
};
// The site's own VLT themes, from before the settings replaced them.
let siteThemes: any[] | undefined;

/**
 * The master colour list as `[value, label, lightness]` tuples. This array is
 * updated in place, so modules holding a reference to it (and default
 * parameters in config/colors.js) always see the current colours.
 */
export const MASTER_COLOR_LIST: ColorTuple[] = toColorTuples(
  DEFAULT_COLOR_CONFIG.colors,
);

/** Called once by the add-on config with the block types that use VLT
 * themes, so their per-block theme lists can be applied. */
export function registerThemedBlocks(blockTypes: string[]) {
  themedBlocks = blockTypes;
}

/** Called once by the add-on config with the add-on's own block types, which
 * are kept out of the block chooser until the add-on is installed. */
export function registerJuiziBlocks(blockTypes: string[]) {
  juiziBlockIds = blockTypes;
}

/** The switches in effect: the dashboard's once installed; before that,
 * only the Juizi blocks switched off. */
const activeBlockLists = (): BlockLists =>
  installed
    ? blockLists
    : { disabled_blocks: juiziBlockIds, enabled_blocks: [], block_groups: {} };

// Every registered block gets the switch. Repeated on each call so blocks
// registered by add-ons loaded after this one are covered too.
const wrapBlocks = () => {
  wrapBlocksRestricted(config.blocks?.blocksConfig, activeBlockLists);
  blockExtensions.forEach(({ id, blockType, group }) => {
    const block = (config.blocks?.blocksConfig as Record<string, any>)?.[
      blockType
    ];
    if (!block || !group) return;
    if (isExtensionOn(id)) {
      if (block.group !== group) block[OWN_GROUP] = block.group;
      block.group = group;
    } else if (OWN_GROUP in block) {
      block.group = block[OWN_GROUP];
    }
  });
};

// Where a block's own chooser group is kept while an extension moves it.
const OWN_GROUP = '__juiziOwnGroup';

/** Called once per extension by the add-on config. */
export function registerBlockExtension(extension: BlockExtension) {
  blockExtensions = [
    ...blockExtensions.filter(({ id }) => id !== extension.id),
    extension,
  ];
}

export const getBlockExtensions = () => blockExtensions;

/** Whether an extension applies: juizi.blocks is installed on the site and
 * the extension is switched on in the dashboard. */
export const isExtensionOn = (id: string) =>
  installed && blockLists.enabled_blocks.includes(id);

/** Whether juizi.blocks is installed on the site, as the backend last said. */
export const isInstalled = () => installed;

/** The dashboard's entry in Site Setup: listed once juizi.blocks is
 * installed on the site. Before that the add-on is offered in Site Setup →
 * Add-ons (config/addons.ts). */
export const CONTROLPANEL_ID = 'juizi-blocks';
const CONTROLPANEL = {
  '@id': `/${CONTROLPANEL_ID}`,
  group: 'Add-on Configuration',
  title: 'Juizi Blocks',
};

export function setInstalled(value: boolean) {
  const was = installed;
  installed = value;
  // The site's own themes are read again when the settings are next applied.
  if (value && !was) siteThemes = undefined;
  wrapBlocks();
  const panels = (config.settings.controlpanels || []).filter(
    (panel: any) => panel['@id'] !== CONTROLPANEL['@id'],
  );
  config.settings.controlpanels = value ? [...panels, CONTROLPANEL] : panels;
  if (!value && was) {
    // Back to the site's own state: the add-on was uninstalled.
    if (siteThemes !== undefined) config.blocks.themes = siteThemes;
    siteThemes = undefined;
    colorConfig = DEFAULT_COLOR_CONFIG;
    MASTER_COLOR_LIST.splice(
      0,
      MASTER_COLOR_LIST.length,
      ...toColorTuples(DEFAULT_COLOR_CONFIG.colors),
    );
  }
}

export function setRuntimeSettings(settings?: Partial<JuiziBlocksSettings>) {
  if (!settings) return;
  blockLists = {
    disabled_blocks: settings.disabled_blocks || [],
    enabled_blocks: settings.enabled_blocks || [],
    block_groups: settings.block_groups || {},
  };
  wrapBlocks();
  if (!settings.color_config) return;
  colorConfig = settings.color_config;

  MASTER_COLOR_LIST.splice(
    0,
    MASTER_COLOR_LIST.length,
    ...toColorTuples(colorConfig.colors),
  );

  if (siteThemes === undefined) siteThemes = config.blocks.themes;
  config.blocks.themes = colorConfig.themes.map(toVltTheme);
  const blocksConfig = config.blocks.blocksConfig as Record<string, any>;
  themedBlocks.forEach((blockType) => {
    const blockConfig = blocksConfig[blockType];
    if (!blockConfig) return;
    const restricted = colorConfig.blocks?.[blockType]?.themes?.length;
    blockConfig.themes = restricted
      ? getBlockThemes(colorConfig, blockType).map(toVltTheme)
      : undefined;
    blockConfig.defaultTheme = getBlockDefaultTheme(colorConfig, blockType);
  });
}

export const getRuntimeColorConfig = () => colorConfig;

/** Switched off in the dashboard. */
export function isBlockDisabled(blockType: string) {
  return blockLists.disabled_blocks.includes(blockType);
}

/** The colours a block type may offer, as `[value, label, lightness]`. */
export function getBlockColorList(blockType: string): ColorTuple[] {
  return toColorTuples(getBlockColors(colorConfig, blockType));
}

/** Text colour for a stored colour value (`var(--name)`). */
export function getColorForeground(value: string) {
  const match = /^var\(--([a-z][a-z0-9-]*)\)$/.exec(value || '');
  return match ? `var(--${match[1]}-foreground)` : undefined;
}

/**
 * The colours a Callout type starts with, as stored block values
 * (`var(--name)`), from the dashboard's "Callout types" table. Colours that
 * no longer exist are skipped.
 */
export function getCalloutTypeColors(type: string): {
  backgroundColor?: string;
  iconColor?: string;
} {
  const entry = colorConfig.blocks?.juiziCallout?.calloutTypes?.[type] || {};
  const known = new Set((colorConfig.colors || []).map((c) => c.name));
  const toValue = (name?: string) =>
    name && known.has(name) ? `var(--${name})` : undefined;
  const result: { backgroundColor?: string; iconColor?: string } = {};
  const backgroundColor = toValue(entry.background);
  const iconColor = toValue(entry.icon);
  if (backgroundColor) result.backgroundColor = backgroundColor;
  if (iconColor) result.iconColor = iconColor;
  return result;
}
