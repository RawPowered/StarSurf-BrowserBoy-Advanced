# StarSurf BrowserBoy Advance

> Open a tab. Launch a starship. Cause absolute chaos.

A standalone, lighthearted 3D arcade space shooter for browsers and browser extensions. Fly through apparently endless space, destroy asteroids, battle enemies and swarms, earn credits, and upgrade your ship. No missions, lengthy introductions, complex NPCs, or account required.

**Status:** Planning / pre-production (v0.0.1 planning baseline). No playable build yet.

## Project contract

- Instant access through a new-tab launcher and a standalone browser build.
- Real-time three-dimensional aerial combat with keyboard and controller support.
- Visually rich space, non-enterable planets, asteroids, neutral traffic and increasingly challenging enemies.
- Bounded memory through seeded, regenerating sectors, pooling, and capped active simulation.
- Local credits, score, and upgrade progression; no server required for core play.
- Reuse license-cleared resources before building equivalent assets or systems.
- Keep BrowserBoy independent of the main StarSurf runtime.
- No missions, walkable worlds, complex NPCs, crafting, multiplayer or mandatory accounts in the initial scope.

## Planning documentation

- [Game bible](docs/GAME-BIBLE.md)
- [Technical architecture](docs/ARCHITECTURE.md)
- [Visual and interaction direction](docs/DESIGN-RULES.md)
- [Asset intake and licensing](docs/ASSET-LICENSES.md)
- [Performance and validation](docs/PERFORMANCE.md)
- [Roadmap and first playable backlog](docs/ROADMAP.md)
- [Browser extension contract](docs/BROWSER-EXTENSION.md)
- [Development directives](AGENTS.md)
- [Third-party notices](THIRD-PARTY-NOTICES.md)

## Technology direction

TypeScript, Three.js, Vite, glTF/GLB, Web Audio and Gamepad API. WebGL 2 baseline and Chrome/Edge Manifest V3 are proposed initial targets. Final dependency versions and browser compatibility must be verified during implementation. No dependencies or third-party assets have been imported yet.

## Naming and licensing

The repository is named `StarSurf-BrowserBoy-Advanced`; the working product name is **StarSurf BrowserBoy Advance**. Product naming and the project code license are owner decisions. Public repository visibility does not itself grant redistribution rights. See the asset intake policy before adding external resources.

## Next milestone

v0.0.2 — First Flight: one controllable starship, visually appealing space, a chase camera, keyboard/controller support, locally bundled assets, a runnable web build and a loadable browser extension. See the roadmap for acceptance criteria.
