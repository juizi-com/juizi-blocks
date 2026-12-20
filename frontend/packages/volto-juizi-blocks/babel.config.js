// Volto 19 ships its Razzle preset as `@plone/razzle`; Volto 18 as `razzle`.
// This file only serves the add-on's i18n extraction (`pnpm i18n`).
const razzlePreset = () => {
  try {
    require.resolve('@plone/babel-preset-razzle');
    return '@plone/razzle';
  } catch (e) {
    return 'razzle';
  }
};

module.exports = function (api) {
  api.cache(true);
  const presets = [razzlePreset()];
  const plugins = [
    [
      'react-intl', // React Intl extractor, required for the whole i18n infrastructure to work
      {
        messagesDir: './build/messages/',
      },
    ],
  ];

  return {
    plugins,
    presets,
  };
};
