# 0.0.6 Visual Overdrive — development preview

Dedicated visual and rendering-engine iteration. Existing flight, combat, gamepad, upgrade IDs, pricing and saved profile schema/key preserved. No changes to credits, damage or spawn budgets. No missions, landings, multiplayer or new runtime dependencies.

## Rendering
- 1024x512 baked procedural nebula sky texture with broad dust band, detail, color variation and distant stellar lighting. 7600 antialiased colored stars with varying sizes. Sky sampling avoids recomputing full nebula noise each frame.
- Three enlarged starting planets, multi-layer gas bands, oceans, polar ice, clouds, terrain and shadow terminators; additive limb atmosphere and refined rings. Planet shading remains procedural, not a photoreal texture pack. Low quality hides atmosphere shells.
- One generated HDR environment map with PMREM reflections; metallic plating, cockpit and dorsal detailing, engine cores and halos, wing panels and navigation accents. Existing CC0 hulls are retained, not replaced by commercial art.
- Distinct projectile cores and transparent additive halos, muzzle glow, engine glow and motion particles, 512 pooled sparks/trails (192 trail slots and 320 explosion slots), and 360 nearby dust samples (quality caps 120/240/360). Reduced motion disables dust and wake emission. No extra per-shot point lights. Geometry/materials/render targets/texture disposed on restart.
- Standard/high/low quality settings preserve resolution caps; no claim of measured FPS improvement. Additional shaders and transparency may affect integrated GPUs.

## Bounded space
Asteroids now selected from a 27-cell deterministic neighborhood, nearest 180 retained, refreshed at sector crossings or 650 units of travel. Stable sector/id and floating-origin-relative position. Destruction history is limited to current resident cells (maximum 4860 IDs); revisiting a fully evicted sector regenerates it. Distant selection and planet refresh can still cause noticeable swaps; this is not fully seamless infinite geometry streaming.

## Qualification
Existing 14 tests plus two neighborhood/rock-memory tests. WebGL smoke verifies existing weapons, enemy damage, pickups, garage purchase/persistence and visual resources. Additional deterministic gameplay scene rendered to 1280x720 PNG, with shader/program error checks and image review evidence. Manual Windows GPU/keyboard/controller testing, actual visual quality, long-run memory and frame pacing remain separate acceptance gates. Asset provenance unchanged. Draft remains unmerged.
