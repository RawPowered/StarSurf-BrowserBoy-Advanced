# Combat Overdrive v0.0.17 — 17A faction spacecraft
Status: isolated development candidate; do not treat as a qualified release until CI and manual review.

## Scope
Retain original four Corsair class model names and gameplay stats. Add plate layering, metallic ribs, cooling vents and emissive markings. Aegis receives four new independent hard-surface silhouettes: Sentinel scout, Halberd interceptor, Warden drone and Bulwark gunship. Cold ceramic armor, cobalt chevrons and blue-white exhaust distinguish Aegis from dark industrial Corsair. Civilian cargo pods gain cargo panel framing and service lights. All geometry is original procedural code, no external assets.

## Resource contract
Nine templates, six material batches per template, maximum 16,000 triangles per hull. Reuse existing four class mesh groups per fighter slot: faction switches rebind shared geometry and materials on existing meshes. A hidden template group keeps every asset reachable for ordinary scene disposal. Unselected templates do not draw. No new enemy slots, collision shapes, gameplay shields, damage rules, credit awards, save fields, dependencies or extension permissions. Player ship builder untouched.

## Qualification
- Unit model-index mapping and fallback coverage.
- Browser smoke: all nine distinct templates, six batches, per-model triangle ceiling, actual fighter geometry inside existing collision radius, same HP/scale, one visible class, same slot/mesh reuse on Corsair-to-Aegis-to-Corsair swap, shared geometry/material identities across simultaneous allies.
- Existing 0.0.16 combat, controller abstraction, builder, cockpit and wreck regression gates retained.
- CI captures the actual staged gameplay renderer plus a nine-hull gallery (Corsair top row, Aegis middle, civilian bottom). Gallery is staged art review, not live gameplay. Manual artistic acceptance, real controller and GPU performance remain outstanding.

## Remaining Combat Overdrive work
17B directional shields and progressive hull damage; 17C spatial combat audio; 17D expanded explosions/debris; 17E qualification and documentation. P1 decals/stripes/numbering, cinematic camera and targeting; P2 photography. No public release or merge authorized.
