# DAG Visualizer

**Concept:** how a scheduler runs a directed acyclic graph of tasks, and why a cycle stops it.

## Features
- Three presets, including one with a cycle.
- Add and remove tasks and dependencies from form controls (up to 16 tasks).
- Step or auto-run in waves, limited to 1–4 workers.
- Topological order (Kahn's algorithm) and the offending cycle path (depth-first search).

## Architecture
| Layer | File | Role |
|---|---|---|
| data | `js/data/presets.js` | Presets, limits, speeds, defaults |
| core | `js/core/DagEngine.js` | Graph, ordering, cycle detection, wave scheduler |
| ui | `js/ui/GraphView.js`, `js/ui/Panels.js` | SVG view, editor, readouts |
| root | `js/main.js` | Wiring, auto-run timer, persistence, shortcuts |

## Shortcuts
`space` run/pause · `s` step · `r` reset · `n` new task · `?` help · `[` `]` other apps · `shift+d` theme

## Tests
From `apps/`: `npm run test:unit` and `npm run test:e2e -- dag-visualizer`.
