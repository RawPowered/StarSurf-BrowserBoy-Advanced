# Combat Overdrive v0.0.17 — 17A faction spacecraft
Status: 17A CI succeeded on commit 059062aa2440 ([build and artifact](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/48101375435)); 17B corrected build 57c3cbece662 passed [CI](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/48103135912); 17C corrected build d8b41352f65d passed [CI](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/48104349413); 17D isolated candidate awaiting qualification.

## Scope
Retain original four Corsair class model names and gameplay stats. Add plate layering, metallic ribs, cooling vents and emissive markings. Aegis receives four new independent hard-surface silhouettes: Sentinel scout, Halberd interceptor, Warden drone and Bulwark gunship. Cold ceramic armor, cobalt chevrons and blue-white exhaust distinguish Aegis from dark industrial Corsair. Civilian cargo pods gain cargo panel framing and service lights. All geometry is original procedural code, no external assets.

## Resource contract
Nine templates, six material batches per template, maximum 16,000 triangles per hull. Reuse existing four class mesh groups per fighter slot: faction switches rebind shared geometry and materials on existing meshes. A hidden template group keeps every asset reachable for ordinary scene disposal. Unselected templates do not draw. No new enemy slots, collision shapes, gameplay shields, damage rules, credit awards, save fields, dependencies or extension permissions. Player ship builder untouched.

## Qualification
- Unit model-index mapping and fallback coverage.
- Browser smoke: all nine distinct templates, six batches, per-model triangle ceiling, actual fighter geometry inside existing collision radius, same HP/scale, one visible class, same slot/mesh reuse on Corsair-to-Aegis-to-Corsair swap, shared geometry/material identities across simultaneous allies.
- Existing 0.0.16 combat, controller abstraction, builder, cockpit and wreck regression gates retained.
- CI captures the actual staged gameplay renderer plus a nine-hull gallery (Corsair top row, Aegis middle, civilian bottom). Gallery is staged art review, not live gameplay. Manual artistic acceptance, real controller and GPU performance remain outstanding.

## 17B directional shields and progressive hull damage
- A three-slot additive shield shell shader uses actual swept-hit or contact normal in ship-local coordinates. Impacts expand out from the strike site and expire after .62 seconds, including the final shield-depleting hit; no ripples for hull-only hits. Reduced motion uses a static localized patch and disables HUD flashes. Exterior shell hidden in cockpit, direction and shield/hull readout remains.
- Six-zone armor wear persists on player and NPC primary armor geometry, with escalating char, scoring and heated cracks. Wear is presentation only, normalized to health and reset on repair/slot reuse. Player modular primary armor included; civilian neutral and capital gameplay unchanged. NPCs still have hull HP only, so misleading NPC shield flashes are removed.
- Moderate and critical hull damage produces local smoke and critical sparks using existing 384-vapor and 512-spark pools; no extra particle capacity. Maximum one player plus one nearby fighter emission per .22 seconds, reduced motion suppresses emissions.
- Damage and shield loss, weapon collision, score, NPC credit rules, cooldowns, HP, upgrades and save schema unchanged. Shield/armor GPU geometry reused; a maximum of one active overlay per NPC, multiple primary player assembly overlays, no new per-hit meshes.
- New pure rule tests and browser regression assert absorption, overflow, direction, rotation, persistence, repair, expiration, bounded hits, reduced motion/cockpit, NPC slot reuse and independent materials. CI captures actual staged damage gameplay, not a playtest. Manual artwork and performance qualification remain.

## 17C spatial combat audio
Sixteen deterministic synthesized sound signatures: pulse, missile, rail, siege, hostile, allied and elite fire, hostile projectile close pass, shield, hull, rock, metal, fighter explosion, capital explosion, pickup and boost. Missile/torpedo launch includes propulsion whoosh; NPCs currently fire bolts, not missiles.
- Ship-relative listener pose before contact and after rebase; world-space events use stereo pan, attenuation and rear/distance filtering, local player impacts use real direction. This is directional stereo, not HRTF or physical Doppler.
- Dual-layer engine with speed, boost and impairment filtering; shared compressor; 24 kHz original mono sample bank under 1 MiB; 16 event voices maximum, four reserved from incidental sounds; critical shield/hull can replace lower-priority voices. Pause cancels active sources and suspends context. Existing mute/user activation retained.
- No external assets, network, permissions, save changes or combat rules changes. One near-pass cue per eligible hostile bolt life.
- Sample bank, direction, rebase, admission, runtime preemption/cleanup and near-pass unit checks; gameplay sound-event routing; real offline stereo audio render; inherited browser and capture gates. Physical headphones, real device performance and human listening review remain pending.

## 17D advanced destruction
- Original authored primitives are partitioned during NPC model construction into intact component batches: 5 for scout/raider and interceptor, 3 for drone, 7 for gunship. Engines and heavy gun mounts are explicitly tagged, wing plates preserved. Both factions get distinct actual-geometry wreck templates. All original vertices retained exactly once, faction colors baked into a separate one-draw-call-per-piece material. No change to live six-material hulls, player customization or neutral cargo gameplay.
- 32 pooled cosmetic fighter pieces and 6 independent secondary sequences; velocity and initial quaternion inherited from destroyed craft, separation impulses and independent angular momentum; 3.4–6.8 s standard persistence, shorter low/reduced motion lifetimes. The 18 legacy micro-fragments, 32 bursts, 512 sparks, 384 vapor and 18 capital modules are retained. Low tier limits component/secondary counts; reduced motion disables secondary stages and wreck vapor. At most two near-player wreck vapor emissions per .18 s. No runtime geometry cloning per kill.
- Eight weapon/structural plasma profiles: differentiated tint, extent, lifetime and elongation; expanding noisy plasma, shock front, hot core, filament and smoke layers in one existing billboard draw. Real weapon identity propagated from swept-hit source. Capital module effects and four-stage final sequence retained with improved plasma and positional secondary audio.
- Wrecks remain non-colliding cosmetic entities, not shootable asteroid chunks, pickups or reward sources. Player/AI credit rules unchanged. No external assets, dependencies, save fields, extension permissions or physical flight changes.
- Browser tests: all eight fighter component sets and exact vertex conservation, actual geometry reuse, duplicate reward protection, inherited momentum, origin rebase, pooled enemy reuse, ordered secondary stages, expiration, NPC reward protection, flood capacity and reduced motion. New destruction gameplay render and pixel gate. Human visual acceptance and real GPU profiling remain pending.

## Remaining Combat Overdrive work
17E qualification and documentation. P1 decals/stripes/numbering, cinematic camera and targeting; P2 photography. No public release or merge authorized.
