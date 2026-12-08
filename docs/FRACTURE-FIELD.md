# Fracture Field 0.0.8 — asteroid combat

Replaces cosmetic one-shot asteroid destruction with progressive section damage. No change to ship combat damage, weapon cooldowns, flight controls, player progression schema, prices or enemy classes. No new external assets or dependencies.

## Mining behavior
Asteroids use a shared irregular convex hull, partitioned into four, seven or twelve fitted convex cells by size. Intact hull, visible damaged cells, detached chunks and secondary shards use the same source geometry. Per-cell HP is size dependent (small 20–27, medium 37–50, large 67–87); cannon base damage 27, missile base damage 95 with 1.7x rock-only multiplier and widened local falloff into adjacent sections. Garage damage bonus still applies. A large asteroid resists multiple pulse hits to one section; a sufficiently strong missile opens several sections. Remaining sections stay in place. Swept convex-plane intersection after a sphere broadphase tests actual surviving solid geometry, not the missing pieces. No global HP shortcut or hidden collision in holes.

Detached sections spin and drift, remain targetable for 18 seconds within 1800 units, and have independent HP. Destroy a detached chunk to split it along a deterministic plane into two fitted secondary shards; destroy shards for dust. These are shot targets, not player collision hazards. Fine rock grain and exposed mineral faces, dust plumes, sparks, missile flashes and section integrity readout. Chunks are finite and may expire or be omitted under saturation.

## Rewards and bounded state
Existing 100 score and 10 CR per original asteroid, paid proportionally by removed sections with cumulative integer rounding. Detached pieces award no additional credits, so there is no double payout. Partial damage and destroyed state survive resident neighborhood refresh/rebase, but evicted sectors regenerate. Targetable chunk pool: 23 primary shapes x 5 slots + 46 secondary shapes x 3 slots = 253 slots. Static damaged cells use instanced geometry, with max 180 rocks across all tiers. Saturation drops new debris rather than evicting an active target. Ship wreckage remains separate (18 visual pieces), plus 32 blast and 512 spark pools. No full rigid-body simulation or arbitrary runtime fracture.

## Validation
24 unit tests and browser smoke verifies actual projectiles: first two cannon hits on a large rock do not break a section, third chips a section, missile detaches multiple sections, partial state survives refresh, a shot splits a detached chunk, another destroys a shard, no extra reward, rebase, saturation and expiry. Existing combat and garage checks retained. Deterministic renderer preview is staged; user-device FPS, material quality and difficulty balance need playtesting. Draft remains unmerged.
