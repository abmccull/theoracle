# The Oracle

The Oracle is a browser-first sanctuary management game set at Delphi. You lay out a precinct, keep stores and walkers moving, receive envoys, and steer prophecy, politics, and reputation across a generated Greek world.

The same simulation also ships in an Electron desktop shell. The web client is the main development target.

## Requirements

- Node.js 22
- pnpm 10.28.2 (`packageManager` in the root `package.json`)

Enable the pinned package manager with Corepack if needed:

```bash
corepack enable
corepack prepare pnpm@10.28.2 --activate
```

## Install

```bash
pnpm install
```

This is a pnpm workspace. App packages live in `apps/*`. Shared libraries live in `packages/*`.

## Run the web client

```bash
pnpm dev
```

Vite serves the game at [http://localhost:5173](http://localhost:5173).

Useful query parameters:

| Parameter | Purpose |
|---|---|
| `seed` | World seed. The same seed and origin recreate the same opening. |
| `origin` | Starting sanctuary, for example `upstart-shrine`. |
| `scenario` | Campaign arc, for example `rising-oracle` or `sandbox`. |
| `difficulty` | `pilgrim`, `oracle`, `prophet`, or `mythic`. |
| `pythia` | Pythia archetype, for example `hearth-voice` or `storm-sighted`. |
| `region` | Opening polis, for example `delphi` or `athens`. |
| `setup=1` | Open the run-setup screen on load. |

Example:

```text
http://localhost:5173/?setup=1&seed=7&origin=upstart-shrine&scenario=sandbox&difficulty=prophet&pythia=storm-sighted&region=athens
```

Unknown ids fall back to defaults. The live run writes the resolved options back into the URL.

## Desktop shell

```bash
pnpm desktop:dev
```

Desktop packaging uses Electron Forge:

```bash
pnpm desktop:package
pnpm desktop:make
```

Desktop saves use SQLite through `better-sqlite3`. That native module must compile on the packaging machine. The default web workflow does not need it.

## Workspace map

| Path | What it contains |
|---|---|
| `apps/web` | Vite, React, and Phaser client. Runtime wiring is in `apps/web/src/runtime.ts`. |
| `apps/desktop` | Electron main process, preload bridge, and native save paths. |
| `packages/core` | Deterministic simulation: clock, commands, reducers, selectors, terrain, prophecy, economy. |
| `packages/content` | Typed game data for buildings, resources, factions, omens, and events. |
| `packages/persistence` | `GameSnapshot` schema and save repositories. Web uses IndexedDB. Desktop uses SQLite. |
| `packages/ui` | HUD, overlays, run setup, and consultation UI. |
| `packages/testkit` | Browser smoke scripts for critical play paths. |
| `docs/` | Architecture, art, balance, and health notes. Start with `docs/architecture.md`. |

Simulation time is integer ticks. `GameSnapshot` is the save contract shared by web and desktop.

## Common commands

| Command | What it does |
|---|---|
| `pnpm dev` | Start the web client. |
| `pnpm build` | Typecheck libraries and build the web bundle. |
| `pnpm lint` | Run ESLint on `.ts` and `.tsx` files. |
| `pnpm typecheck` | Run `tsc --noEmit` in every package. |
| `pnpm test` | Run Vitest in every package. |
| `pnpm smoke:all-critical` | Run the critical browser smoke scripts. These need a running client. |

Art pipeline commands (`pnpm art:*`) are for asset generation, not for playing or testing the simulation.

## Tests

Core simulation tests live in `packages/core/tests`. Persistence tests live in `packages/persistence`. Other packages currently exit successfully when they have no unit tests.

```bash
pnpm test
pnpm --filter @the-oracle/core test
```

GitHub Actions runs install, lint, typecheck, test, and build on pull requests and on pushes to `main`. See `.github/workflows/ci.yml`.

## Play controls

- The bottom toolbar selects roads and buildings.
- Overlay buttons or keys open Oracle (`O`), World (`W`), Stores (`S`), Priests (`P`), and the other management panels.
- Speed controls pause or run the simulation at 1x, 2x, or 3x.
- `?` opens the help overlay. `Esc` opens the menu or closes an overlay.
- `?setup=1` reopens run setup.

The browser client writes an IndexedDB autosave when the simulation day changes. Manual load currently reads `slot-1`. Confirm save and load behavior in the running client before relying on it for a long session.

## Where to read next

- `docs/architecture.md` — runtime split, tick loop, and persistence.
- `docs/content-model.md` — content definitions.
- `docs/AUDIT-2026-12.md` — December 2026 health audit, remaining advisories, and follow-ups.
- `docs/restart-context.md` — older handoff notes. Prefer this README and `docs/architecture.md` for current setup.

## Health notes for new contributors

On 2026-12-29, lint, typecheck, test, and build were brought back to green, compatible dependency patches were applied, and CI was added. Remaining high-severity advisories are mostly Electron 40.x and unpatched `extract-zip`. Those need a planned major upgrade, not a silent bump. Details are in `docs/AUDIT-2026-12.md`.
