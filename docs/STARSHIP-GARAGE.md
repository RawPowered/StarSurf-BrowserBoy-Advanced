# 0.0.5 Starship Garage — development preview

Adds persistent offline progression on top of First Contact. Existing flight, fire, boost and evade controls remain unchanged. Y/Triangle now opens the garage (previously settings); U opens it from keyboard; flight settings remain accessible from pause/launcher. D-pad/stick selects modules, A purchases, B returns. Purchases pause simulation and update the live ship when flight resumes.

## Economy
First-time profile starts with 100 CR. Previous run-only balances from 0.0.4 cannot be migrated after the page closes. Asteroid and collected enemy credits bank automatically as earned; score is a run counter and personal best is retained. Ship upgrades, bank and high score survive defeat and browser restart within the same browser profile/origin. Standalone web and extension storage are separate. Clearing browser data or uninstalling an extension may erase progress. No accounts, real money, remote service or telemetry.
Seven five-level upgrade tracks: cannon damage +18% per level, fire control +12% rate, shield +25 capacity, hull +25 integrity, engine +12% maximum speed, credit magnet +25% pickup radius, recharge +20%. Costs increase by 1.65x per level rounded to 5 CR; provisional balance. Damage/flight/capacity/magnet/recharge stats are actually applied. No free healing from repeatedly resuming.
Single versioned storage record; compare-before-commit revision check, Web Lock shared across active game and garage purchases, monotonic per-run bank cursor advanced only after successful write. Save failures visible and corrupt profiles not overwritten. Credits and score do not carry across origins/dev builds automatically.

## Art
Three additional CC0 Kenney models: speeder A, speeder B, cargo A; source blobs preserved and provenance recorded. Enemy classes have distinct base silhouettes; swarm uses racer derivative. Player receives cockpit/vent detailing and updated explosion ring effects. These are prototype improvements, not final art.

## Qualification
CI runs syntax, GLB integrity, unit tests, local build and headless WebGL smoke covering combat, garage purchase, persisted readback and applied shield capacity. Manual tests: earned credits persist across browser reload/defeat, garage controller navigation, purchase debits, cross-tab pause/resume, maxed/insufficient upgrades, upgrade effects, physical controller and GPU, long-run memory and balance. Draft branch remains unmerged until review. No missions, landings or multiplayer.
