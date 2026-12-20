# Volto 18 build check

The development site (`frontend/`) runs Volto 19. Most sites using
juizi-blocks still run Volto 18 with Volto Light Theme 7, so this folder
checks that the add-on still builds there.

`make build-volto-18` (from `frontend/`) copies the add-on into
`packages/` here, installs Volto 18.35 and Volto Light Theme 7.8.6, and
builds a production bundle. It proves the add-on compiles and its imports
resolve on Volto 18; it doesn't run the tests there (they run on Volto 19's
Vitest setup).

Everything this creates (`core/`, `packages/`, `node_modules/`, the lock
file, `build/`) is ignored by git.
