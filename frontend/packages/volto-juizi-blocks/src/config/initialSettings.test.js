import config from '@plone/volto/registry';
import { applyInitialSettingsExtender } from './initialSettings';
import { DEFAULT_SETTINGS } from '../settings/constants';
import { registerThemedBlocks, setRuntimeSettings } from '../settings/runtime';

const vltThemes = [{ name: 'default', label: 'Default', style: {} }];

describe('settings in the browser', () => {
  beforeEach(() => {
    config.blocks = {
      ...config.blocks,
      themes: [],
      blocksConfig: { juiziCallout: { id: 'juiziCallout' } },
    };
    registerThemedBlocks(['juiziCallout']);
    window.__data = {
      juiziBlocksSettings: { installed: true, data: DEFAULT_SETTINGS },
    };
  });

  afterEach(() => {
    delete window.__data;
    setRuntimeSettings(DEFAULT_SETTINGS);
  });

  it('applies the saved themes after every add-on, so the first render matches the server', () => {
    // An add-on listed later (Volto Light Theme) sets its own themes.
    config.blocks.themes = vltThemes;
    const stack = ['middleware'];
    expect(applyInitialSettingsExtender(stack)).toBe(stack);
    expect(config.blocks.themes).not.toBe(vltThemes);
    expect(config.blocks.themes.map((t) => t.name)).toEqual(
      DEFAULT_SETTINGS.color_config.themes.map((t) => t.name),
    );
  });
});
