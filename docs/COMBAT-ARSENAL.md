# Combat Arsenal 0.0.11

Three P0 combat priorities. No missions, new dependencies, network services, extra enemy/projectile slots or storage permissions.

## Subsystems
Shields absorb impacts as before; only actual hull loss triggers directional impairment. Aft affects propulsion (65% speed multiplier, boost disabled); nose/dorsal affects weapons (1.65x new-shot cooldown); port/starboard/ventral affects maneuvering (58% steering and roll rate). Multiple independent timers can overlap. Recovery is automatic over 5–13 seconds, longer for heavier hits. No permanent damage to purchases or separate repair economy; no restoration of lost hull. HUD shows all three conditions, time remaining, impact source and affected system.

## Arsenal
Pulse cannon and homing missile unchanged at 27 / 95 base damage. Rail Lance (450 CR one-time unlock): 165 damage, 2600 U/s, 1.35s cooldown, narrow aiming cone, no homing, localized rock damage. Siege Torpedo (850 CR): 240 damage, 580 U/s, 2.1s cooldown, homing, existing rock-only explosive multiplier and adjacent-section falloff. Shared existing secondary cooldown prevents mode-switch bypass. Projectiles store their firing spec/damage, so switching never changes an in-flight shot. Green rail beam and pink heavy torpedo use existing 128-shot pool. V / D-pad Right cycles unlocked secondary modes, LT / X fires selected mode; RT / Space remains primary. Missile is default on a new run. Existing garage stats apply to all weapons. Profile schema/key remain v1; legacy profiles lacking only these two optional unlock fields normalize to locked without losing credits or levels. Downgrading to older builds and saving may discard unlock fields; retain backups before downgrading.

## AI
New original elite gunship silhouette: larger armor pods, four visible weapon mounts, twin nacelles, crimson illumination. 220 HP, 22-damage heavy bolt, 150-credit pickup / 1000 score, standoff steering and existing obstacle navigation. Elite joins waves from 65 seconds; three drones in later waves share a squad clock with rotating two-second pressure roles and flank/elevation separation. Only the active role fires in its attack window. A singleton remains independent. Local avoidance and cover checks still apply. No full fleet tactical planner or global pathfinding. Maximum 24 hostile fighters and 96 hostile projectiles unchanged.

## Validation
37 unit tests including legacy decode, one-time purchases, damage/weapon specs and attack windows. Browser smoke extends previous gates with live elite fire and actual rail/torpedo hits, lock/edge/cycle behavior, shield-only and hull impairment, repair, late-wave squad spawn and rotating shots, and garage persistence for both new unlocks. Staged renderer preview with elite, drones and heavy shots. Real hardware/controller balance, FPS, memory and artistic acceptance still pending. Draft branch unmerged.
