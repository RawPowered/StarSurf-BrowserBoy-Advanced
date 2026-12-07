# Game Bible — v0.1 planning baseline

## Vision
StarSurf BrowserBoy Advance is a playful, unserious, visually polished 3D arcade shooter: super Asteroids with enemy ships, neutral NPCs, swarms, credits and upgrades. Open a new tab and get into play with one action. Sessions can last minutes or hours. Fun outranks realism.

## Protected scope
Single-player aerial spaceship combat only. No missions, story gates, dialogue trees, landings, walkable planets, complex NPCs, crafting, multiplayer, real-money economy, mandatory accounts or persistent universe database. Non-enterable planets of varied sizes and simple stations are scenery. The main StarSurf runtime is not a dependency.

## Core loop
Launch/resume -> fly -> shoot/evade -> collect credits and pickups -> upgrade -> survive -> repeat. No obligatory destination. Destroyed enemies and asteroids drop credits or occasional repairs/powerups. Personal best score and survival time encourage replay. Death resets run score and temporary powerups; proposed permanent upgrades and unspent credits persist. Tune economy through playtests; never require grinding to make flight enjoyable.

## Flight
Third-person chase camera, pitch/yaw/roll, throttle, brake, boost, forgiving arcade stabilization, optional inverted axes and aim assist. Responsive banking, engine trails, speed-dependent FOV. Use swept collision checks for fast projectiles. Player should enjoy flying even without enemies.

## Proposed controls
WASD pitch/yaw; Q/E roll; R/F throttle/brake; Space primary; X secondary; Shift boost; Ctrl evade; U upgrades; Esc pause. Controller left stick pitch/yaw; right stick X roll/Y throttle; RT/R2 primary; LT/L2 secondary; A/Cross boost; B/Circle evade; Y/Triangle upgrades; Start pause. Remappable inputs, dead zones and sensitivity. Test mappings on hardware; no requirement to memorize every control before launch.

## Encounters
First playable: one base player ship, rookie raider, interceptor, swarm drone, neutral drifter. Later add gunships, elite aces and larger combat ships only after core feel is proven. AI uses finite states (wander/detect/pursue/attack/evade/disengage) and reusable steering. Spawn offscreen at safe distances; telegraph danger; cap threats. Director balances calm and combat using run time, player strength and recent intensity. No quests.

## Progression
Primary pulse cannon and secondary missile first. Proposed upgrade categories: damage, fire rate, projectile speed, shield capacity/recharge, hull integrity, boost, handling, pickup radius. Later special weapons only if distinct and fun. Upgrade overlay pauses combat. All credits are fictional and local. Example starting prices: cannon 450, shield 600, boost 800, missiles 1000 CR; placeholders until balancing tests.

## Environment
Deterministically seeded, regenerating finite resident space; visually endless travel. Varied planets, moons, rings, stars, nebulae, asteroid fields and simple stations. Planets cannot be entered; use exclusion boundaries and readable approach cues. No seamless surface simulation. Sector generation must not cause visible walls or growing retained state.

## Tone
Playful brief announcements such as Certified Space Menace; never block control. No excessive tutorials. No gore. Visual spectacle and readable combat are both required.

## Definition of success
Immediate accessible launch, satisfying flight and combat, reliable local saves, bounded long-run resource use, licensed resources, responsive keyboard/controller and consistent browser lifecycle behavior. See PERFORMANCE and ROADMAP for gates.
