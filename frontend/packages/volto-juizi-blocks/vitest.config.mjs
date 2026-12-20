import { defineConfig } from 'vitest/config';
// The Volto test configuration comes from the development site's
// installation of Volto (frontend/core).
import voltoVitestConfig from '../../node_modules/@plone/volto/vitest.config.mjs';
import path from 'path';

// Volto resolves an add-on name to its `src`; tests that import the add-on by
// name need the same alias. Volto runs the tests inside the projects of its
// `test.projects`, each with its own `resolve.alias`, so the aliases go into
// every project as well as the top level.
const addonAliases = {
  'volto-juizi-blocks': path.resolve(__dirname, 'src'),
};

// The setup files of the Volto configuration live in frontend/core. Vite
// serves them only from folders it is allowed to read.
const serverFs = {
  allow: [path.resolve(__dirname, '../..'), __dirname],
};

export default defineConfig({
  ...voltoVitestConfig,
  resolve: {
    alias: {
      '@plone/volto': path.resolve(__dirname, '../../core/packages/volto/src'),
      ...addonAliases,
    },
  },
  test: {
    ...voltoVitestConfig.test,
    projects: voltoVitestConfig.test.projects.map((project) => ({
      ...project,
      server: { fs: serverFs },
      resolve: {
        ...project.resolve,
        alias: { ...project.resolve?.alias, ...addonAliases },
      },
    })),
  },
});
