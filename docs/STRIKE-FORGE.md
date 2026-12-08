# Strike Forge 0.0.7 — P0 combat visuals

Development preview built on Visual Overdrive. No changes to flight camera, flight/weapon rules, economy, profile key/schema, upgrade prices, enemy class stats, spawn budgets or controller mappings. No new runtime dependencies.

## Fleet
Five original procedural hard-surface designs: Vanguard-X hero (swept wing panels, stepped fuselage, canopy, dual nacelles, vents, weapons, trim and navigation lights), raider dart, swept twin interceptor, angular swarm drone and cargo hauler. Geometry is batched into material meshes and reused across enemy clones. Blue hero, red raider, amber interceptor, violet drone and green hauler. Original assets remain licensed in repository but are no longer used by the active ship renderer. This is an art iteration, not final high-end asset certification.

## Destruction
Replace solid sphere and rigid shockwave mesh with time-varying billboard shader: flash, irregular expanding fireball, a subtle rapidly fading pressure front and stylized vapor. Distinct brief hit, ship destruction and rock destruction timing. Ship debris has metallic facets and angular rotation. Glow, particles and exhaust are bounded; reduced-motion setting reduces explosion intensity and lifetimes.

Asteroid breakup uses precomputed Voronoi partitions of a convex rock proxy with distinguishable interior faces. Sizes <13, 13–<28 and >=28 units generate 4, 7 and 12 fitted pieces, respectively. Positions and scales inherit rock transform; pieces spread and tumble with varied velocities and spin, shrinking only near expiry. Convex approximation is not literal runtime fracture of the irregular surface mesh. Debris is visual-only, not shootable or collidable, and cannot award credits; the original rock is destroyed once using the existing scoring rule. No physics engine or new gameplay complexity. 26 geometry groups x 6 slots = 156 maximum active fragments; 32 layered blast meshes; existing 512 spark/trail pool. Rebase active effects, reuse oldest slots under saturation, release instance buffers and other GPU resources at restart.

## Validation
19 unit tests including deterministic fracture partition and volume preservation, and WebGL combat smoke verifies real asteroid fractures, enemy debris, capacity saturation, rebase, expiry and garage persistence. Localhost visual fixture stages actual renderer effects in a deterministic composition; not an organic player recording. Validate image pixels and inspect the frame before delivery. Windows controller/GPU, sustained frame pacing, real combat art tuning and longer-run memory measurement remain pending. Draft branch remains unmerged.
