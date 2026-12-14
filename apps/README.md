# Apps

Static interactive apps at `https://narc-kany.github.io/apps/`. They also run from disk (`apps/index.html`). No runtime dependencies and nothing to `npm install`.

## Commands (run in `apps/`, Node 20+)
| Command | Does |
|---|---|
| `npm run build` | Bundles `shared/` into `shared/dist/` and regenerates the `gen:*` regions of `index.html` |
| `npm run build:check` | Fails if generated files are out of date |
| `npm run test:unit` | All `*.test.js` files |
| `npm run test:e2e` | Headless Chrome or Edge (`CHROME_PATH` to override) |
| `npm run test:e2e -- <app-id> --shots` | One app, with screenshots in `tests/e2e/artifacts/` |
| `npm test` | All three checks |
| `npm run serve` | http://localhost:8080/apps/ |

GitHub Pages serves the committed files, so run `npm run build` before committing.

## Layout
- `../assets/js/apps.js` — the catalogue, single source of truth.
- `shared/css/tokens.css` — the only place design tokens are defined.
- `shared/js/` — the `APPS` runtime; bundle order is in `tools/order.cjs`.
- `home/` — catalogue page logic.
- `<app-id>/` — `js/data` (constants), `js/core` (pure logic), `js/ui` (views), `js/main.js` (wiring).

## Adding an app
1. Add an entry to `../assets/js/apps.js` with `path: '<id>/index.html'`. Use `status: 'planned'` until it exists.
2. Copy an existing app folder and keep the script order in its `index.html`. JavaScript must be classic IIFE scripts (no `type="module"`), so it loads from disk and in Node.
3. Register modules as `APPS.module('app.<camelCaseId>.Name', factory)` and export with `APPS.export`.
4. Write `tests/<id>.test.js` (data and core) and `tests/<id>.e2e.mjs` (every control).
5. `npm run build && npm test`.

Always link to `index.html` explicitly: a folder link shows a file listing when opened from disk.

## External entries
An entry with `external: true` points at a page outside `apps/` (the desktop simulator: `../macos/index.html`). It gets a catalogue card, but no standard files, no `[` `]` navigation and no per-app smoke tests.

## Desktop simulator
Source is in `../macos-src/` (see its `NOTICE`); the committed build is `../macos/`. Rebuild with `npm ci --ignore-scripts && npm run build` inside `macos-src/`. It is tested by `tests/e2e/macos.mjs` and does not run from `file://`.
