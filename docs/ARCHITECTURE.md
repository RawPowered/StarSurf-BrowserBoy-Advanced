# Architecture — Combat Overdrive v0.0.17

Current implementation: native ES modules (JavaScript), pinned Three.js 0.180.0, WebGL 2, local asset pipeline and Node 22+ build tooling. No Vite, TypeScript, backend, mandatory network, accounts or external analytics. Browser and Manifest V3 new-tab builds use the same byte-identical shared runtime; extension adds manifest and toolbar service worker.

## Runtime ownership
| Subsystem | Source | Contract |
|---|---|---|
| Entry, menus, HUD | apps/shared/main.js, index.html, styles.css | Local settings, launcher, garage, workshop, diagnostics, browser lifecycle |
| Flight/simulation | packages/engine/game.js, core.js | Fixed 60 Hz, maximum five catch-up steps, quaternion flight, interpolated rendering, floating origin |
| World/navigation | packages/rendering/world.js, mining.js, structures.js; engine/navigation.js, flight-contact.js | 27 resident sectors, 6 planets, 180 rocks, bounded fracture and structure state; swept contacts |
| Combat | packages/combat/arena.js, weapons.js, rules.js, arsenal.js, factions.js, battle-flow.js | Authoritative health, scores, credits, faction rules, bounded fighter and projectile pools |
| Art/visual damage | packages/rendering/ship.js, fleet-style.js, combat-damage.js, effects.js, trails.js | Original procedural hull batches, damage presentation, bounded particles and vapor |
| Destruction | packages/rendering/destruction.js, fighter-wrecks.js, fighter-wreck-geometry.js, capital-wrecks.js | Shared component geometry and cosmetic pools; no reward authority |
| Audio | packages/audio/engine.js, sound-design.js | Local procedural sample bank, ship-relative stereo, reserved priority voices, pause/mute |
| Input | packages/input/actions.js, mapping.js, haptics.js | Keyboard/gamepad action abstraction; optional haptics |
| Progression | packages/progression/profile.js, ships.js, workshop.js, components.js | Local versioned profile, Web Locks single-writer coordination, purchases and build presets |
| Camera/quality | packages/rendering/cockpit.js, ship-preview.js; engine/graphics-director.js | Cockpit/chase, adaptive quality independent of gameplay balance, garage preview |
| Build/qualification | tools/build.mjs, tools/check.mjs, tools/smoke.mjs, tools/qualification-smoke.mjs, tools/package_release.py | Local builds, deterministic regression, exact commit receipt, package parity |

## Contracts
Simulation owns collisions, movement, faction relationships, reward authority, and progression. Render layers consume events and interpolate; cosmetic wrecks and damage effects do not change hitboxes or produce additional credits. Explicit pool limits, immutable shared geometry, fixed cadence effect emissions and bounded resident memory protect runtime costs. World shifts apply to every active world-space system and listener pose. The profile is versioned local storage with coordinated single-session ownership; no new schema required for 17A–17E. Hidden/blur and pause behavior remain governed by existing launcher and input lifecycle.

See [system map](SYSTEM-MAP.xml), [variable map](VARIABLE-MAP.xml), [performance](PERFORMANCE.md), [qualification](QUALIFICATION.md), and [milestone bank](MILESTONE-BANK.md). Physical device and store qualification remain separate. Future proposals such as WebGPU, multiplayer and additional game modes are not implemented or approved by this document.
