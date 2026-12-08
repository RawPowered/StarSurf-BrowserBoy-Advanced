# Orbital Frontier 0.0.10 — development preview

Three P0 systems from Impact Vector roadmap. Retain controls, camera, asteroid fracture, ship weapon damage and profile schema. No missions, interiors, docking, multiplayer, new dependencies or permissions.

## Stations
Two modular hard-surface archetypes: orbital relay (ring and supports) and frontier foundry (industrial spine, habitats and arrays). Deterministic sector placement, at most three active, two starting landmarks. Major modules have oriented swept box colliders; openings remain traversable with sufficient clearance. Neutral stations block projectiles and take no damage or award credits. Contact uses existing shield-first damage. Static geometry is batched by material and shared across three slots. Asteroid generation excludes station envelopes in the same sector.

## Capital ships
Up to two hostile dreadnoughts (approximately 200 units long) in reusable slots. First natural encounter after 17 seconds; later attempts every 26 seconds, subject to available clear spawn. Nine independently shootable modules: armored prow, two armor pods, reactor, bridge, two turrets and two engines. Each has integrity and disappears with localized debris/explosion upon destruction; destroyed modules no longer collide. Two engine modules control speed, two turrets control outgoing fire. Fully dismantled ship disappears; proportional total reward 2700 score / 360 credits banked immediately, once per module. No immunity phases or mandatory objectives. Caps, despawn and rebase preserve finite runtime; capital damage is run-local, and despawned capitals are not persistent.

## Navigation
Fighters and neutral traffic plan staggered short look-ahead detours around rocks, fragments, stations, capital modules, planet boundaries, player and nearby ships. Swept movement safeguard slides/stops at solid contacts, prevents high-speed tunneling through proxy geometry; line-of-sight checks prevent enemies firing through cover, and hostile bolts stop on structures. Capital movement is slow and stops if the path is blocked; it does not use the fighter detour planner. No global navigation mesh or guarantee of solving every concave trap. Collision shapes approximate module geometry.

## Qualification
32 unit tests including station determinism and rebase, box contacts and capital module reward/capability rules. Headless browser checks actual capital weapon damage, turret destruction, station collision/opening/protection, NPC steering/stop, capital bounds/rebase, reward idempotency and existing flight/mining/garage regression. Rendered scene is a staged fixture, not player recording. Physical controller, sustained GPU performance and long-run memory still require real-device qualification. Draft branch remains unmerged.
