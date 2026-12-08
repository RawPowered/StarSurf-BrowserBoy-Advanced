# StarSurf BrowserBoy Advance

> Open a tab. Launch a starship. Cause absolute chaos.

A standalone, lighthearted 3D arcade space shooter for browsers and browser extensions. Fly through apparently endless space, destroy asteroids, battle enemies and swarms, earn credits, and upgrade your ship. No missions, lengthy introductions, complex NPCs, or account required.

**Status:** v0.0.8 Fracture Field (development preview). Source is ready for build and review; see CI and manual test gates before calling it qualified.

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

First Flight uses pinned Three.js r180, native ES modules, a minimal Node build, glTF/GLB, Web Audio and Gamepad API. WebGL 2 and Chrome/Edge Manifest V3 are baseline targets. The provisional TypeScript/Vite plan is deferred for this dependency-minimal slice; see [First Flight implementation and install guide](docs/FIRST-FLIGHT.md). The included Kenney racer is CC0; see notices.

## Naming and licensing

The repository is named `StarSurf-BrowserBoy-Advanced`; the working product name is **StarSurf BrowserBoy Advance**. Product naming and the project code license are owner decisions. Public repository visibility does not itself grant redistribution rights. See the asset intake policy before adding external resources.

## Next milestone

[Fracture Field](docs/FRACTURE-FIELD.md) adds persistent resident asteroid section damage, precise convex surface hit testing, powerful rock-only missile splash, and independently shootable fragments and shards. Garage progression and flight/combat controls remain intact. Extended real-device qualification remains pending.

## Run the candidate

```sh
npm ci
npm run check
npm test
npm run build
npm start
```

Open http://127.0.0.1:4173, or load `dist/extension` as an unpacked extension in Chrome/Edge developer mode. See [First Flight](docs/FIRST-FLIGHT.md) for controls, limitations and verification.
