import { setInstalled, setRuntimeSettings } from '../settings/runtime';

/** Applies the settings the app starts with. In the browser that is the
 * state the server rendered with; otherwise the add-on starts inactive until
 * the backend says it is installed. */
export function applyInitialSettings() {
  const state =
    typeof window !== 'undefined'
      ? (window as any).__data?.juiziBlocksSettings
      : undefined;
  setInstalled(state?.installed === true);
  if (state?.installed === true) setRuntimeSettings(state.data);
}

/**
 * A store extender (config.settings.storeExtenders) that applies them in the
 * browser. Volto creates the store once every add-on is configured and before
 * the first render, so this is the earliest safe moment: applied while this
 * add-on is configured, an add-on listed after it (Volto Light Theme sets
 * config.blocks.themes) would undo them, the first render would differ from
 * the server's and React would throw the server's HTML away.
 */
export function applyInitialSettingsExtender<T>(stack: T): T {
  if (typeof window !== 'undefined') applyInitialSettings();
  return stack;
}
