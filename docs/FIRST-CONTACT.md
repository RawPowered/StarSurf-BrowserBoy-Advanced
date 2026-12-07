# 0.0.4 — First Contact

User confirmed that 0.0.3 shoots and controller support improved. Sampled recording shows successful boosts, consistent ship framing and rising score, but long quiet stretches between targets.

## Scope
- Preserve flight physics, controller controls and launch/install behavior from 0.0.3. Three enemy types: raider, interceptor, swarm drone. Neutral green traffic flies independently.
- A timed encounter director begins at 3 seconds, scales hostile limit from four to at most 24 and introduces mixed waves, then swarm groups. No objectives, missions or mandatory route. Enemies pursue and strafe, fire red bolts, have distinct speed, HP, size and rewards. They despawn beyond 2400 units or near exclusion geometry. The current hero GLB is reused with color/material/wing variations; final art is pending.
- 100 shield, 100 hull, shields recharge after four seconds without damage; defeat ends the run; relaunch creates a fresh run. Missile homing inside a forward acquisition cone and limited pulse assist. Asteroids remain destructible; destroyed enemies grant score and drop collectible gold credits, attracted within 210 units. Score, kills and credits are run-local; no durable economy or upgrades yet.
- Threat radar, enemy brackets and HP, player shield/hull bars, hit flash (disabled with reduced motion), pickups and distinct sound. All flight keys and standard controller mapping remain unchanged.
- Bounded pools: 24 hostile ships, four neutral ships, 96 hostile bolts, 48 credits, 128 player projectiles, 32 burst meshes, 180 rocks and six planet objects. Rebase all active dynamic coordinates across sector boundaries.
- No new third-party assets, dependencies or browser permissions. No missions, planetary landings or complex NPC systems.

## Qualification
CI syntax, asset integrity, unit tests, package build and browser WebGL smoke. Smoke requires both original asteroid weapons and new enemy kill, enemy damage, pickup collection, neutral ship, camera distance and exact pool sizes. Physical Windows GPU/gamepad, extended play/soak, balance and visual QA are separate gates. Credits/upgrades persistence, more distinctive hero and enemy models, polished explosions and full remapping remain future milestones. This is a development preview, not a public release.
