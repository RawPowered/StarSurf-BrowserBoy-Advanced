# Fleet Wars 0.0.13

Arcade faction combat and a persistent three-hull hangar. No missions, campaign, multiplayer, new external assets, dependencies or permissions.

## Factions and escorts
Corsair hostiles and Aegis allied fighters share the existing 24-fighter and 96-NPC-projectile pools; at most six allied fighters. Civilian traffic remains in four neutral slots. Aegis patrols attempt to join combat from 12 seconds, then every 19 seconds, subject to available slots and clear position. Blue beacons/bolts/radar mark Aegis; Corsair target locks are hostile only. Both use local opponent selection, bounded predictive aim, real swept projectiles, obstruction tests and existing obstacle navigation. Corsair fire can hit Aegis or player; Aegis fire hits Corsairs and destructible capital modules, not player. Player shots stop on protected allied ships without damaging them. NPC kills and NPC-destroyed modules generate no player score or credits. No faction reputation system or friendly-fire penalties. Aegis ships are not globally simulated outside resident active space.

Each naturally spawned Corsair dreadnought attempts two interceptor escorts, limited by available pool and collision-safe positions. Escorts use moving guard offsets, defend nearby enemies and release assignment when capital despawns/dies (UID guard prevents reuse). Capital turrets prefer nearby Aegis targets. Station/planet/asteroid cover remains. AI is local and bounded, not a strategic fleet simulation.

## Hangar
Vanguard-X is free/balanced (100 shield / 100 hull; base speed/turn/damage). Spectre-R costs 650 CR (80/80, 124% speed, 125% turn, 90% damage). Bastion-M costs 1400 CR (145/160, 78% speed, 74% turn, 118% damage). Authored silhouettes, matching exhaust positions, approximate per-hull collision radius, same controller controls and shared weapon/upgrade inventory. Purchased hulls remain owned; buy selects for next new run. Selecting an owned hull is free. Mid-run selection never changes current ship or refills vitals. Explicit end-run/launch option appears in garage when a different hull is selected; pending credit saves block discard. Old profiles migrate optional fields without loss. Downgrading and saving can discard new fields.

## Qualification
44 unit tests including ownership, migration, active ship stat override and faction rules. Browser gates include independent AI firing, reciprocal opposing projectile damage, no reward for NPC kills, protected allies, escort spawn/steering/release, NPC capital module damage, bounded patrols, actual garage purchases, equipped-hull restart, all previous flight and combat tests. Staged visual frame. Real controller/GPU and balance qualification pending. Draft unmerged.
