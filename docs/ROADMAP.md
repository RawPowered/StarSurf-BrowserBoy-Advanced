# Roadmap

Status: planning baseline. No game code or assets implemented.

| Version | Milestone | Exit gate |
|---|---|---|
| 0.0.1 | Foundation | Game bible, architecture, asset policy and backlog committed |
| 0.0.2 | First Flight | One ship, controls, chase camera, space backdrop, web build and loadable extension |
| 0.0.3 | First Contact | Primary/secondary weapons, asteroids, three enemy behaviors, neutral drifter, collisions and credits |
| 0.0.4 | Endless Space | Seeded sector regeneration, floating origin, bounded memory, varied non-enterable planets |
| 0.0.5 | Swarm | Capped encounter director and formations with readable threat cues |
| 0.0.6 | Garage | Upgrade menu, economy, durable saves and personal best |
| 0.0.7 | Visual Overdrive | Qualified materials, effects, audio and adaptive quality |
| 0.0.8 | BrowserBoy | Polished launcher, tab lifecycle, controller menus, offline packaging |
| 0.0.9 | Qualification | Performance, extended play, browser and licensing gates |
| 1.0.0 | Advance | Owner-approved public release |

## Immediate work package: First Flight
- [ ] Verify Node/toolchain and current dependency compatibility; initialize TypeScript/Vite/Three.js with lockfile and CI.
- [ ] Intake one visually suitable hero ship, asteroid assets, planet textures and audio under asset policy; optimize models offline.
- [ ] Implement shared runtime, deterministic fixed timestep, camera and flight input abstraction.
- [ ] Implement sky, stars, atmospheric planet scenery and basic engine trails.
- [ ] Establish finite sector and resource pool interfaces early; no permanent growing arrays.
- [ ] Bundle standalone web app and MV3 extension with local assets; load unpacked in Chrome/Edge.
- [ ] Add local settings, basic launcher, pause and focus handling.
- [ ] Add smoke tests and developer diagnostics; record actual FPS, memory and build size.
- [ ] Deliver runnable build, install instructions, known issues and test evidence.

## First Flight acceptance
Player can launch and fly one ship through appealing 3D scenery, pitch/yaw/roll/boost using keyboard and tested controller, pause/resume without stuck inputs, and run offline from extension. No placeholder claims of completion. Combat and full regenerative traversal remain subsequent milestones; develop their interfaces now without scope creep.

## First combat vertical slice
Combine First Flight with three enemy types, one neutral NPC, destructible asteroids, laser/missile, credit drops, basic upgrade menu, three planetary appearances and bounded regeneration before broadening art or content. No missions or world surfaces.
