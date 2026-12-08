# Ship Forge 0.0.14 — development preview

Flight refinement, event-driven haptics, combat pacing and modular cosmetic builds. Existing Fleet Wars ownership, weapon damage, credit economy, entity caps and controls retained. No new dependencies, permissions, or external assets.

## Flight and haptics
Balanced, linear and precision stick response; adjustable radial dead zone 8–28%; faster angular response, steering alignment and braking. Keyboard activity takes precedence over analog drift. Existing keyboard/gamepad mappings remain. Dual-rumble feedback for actual weapon shots, hits, boost engagement, pickups, shield damage, hull damage, collision and defeat; coalescing and priority limit requests, stronger events preempt lower ones. Strength and enable settings persist. Stop on pause, blur, hidden tab, disconnect or unsupported hardware. No haptics required to play. Browser/controller support and subjective feel require device tests.

## Battle flow
Fighter attack runs, dogfighting and post-fire disengagement; elites maintain standoff and drones retain coordinated attack windows. Reinforcement cadence adapts to hostile density and player hull; allied patrol arrival cadence adapts to threat. Existing local navigation, projectile obstruction, faction protection and reward guards preserved. No strategic persistent campaign.

## Ship builder
Garage has separate hangar/upgrades and builder views. Actual locally rendered 3D preview, manual orbit, four wing choices including factory, Delta Strike (220 CR), Talon-X (380 CR), Razor Stealth (520 CR). Purchased wings are shared unlocks across owned hulls; loadout and three paint channels are saved per hull. Eight colors plus factory finish for hull, wing armor and trim; free paint, independent channels, reset. Purchases and equipment use existing profile/session locking. Legacy v1 profiles normalize missing workshop fields without resetting credits. Builds apply next run; ending a paused run requires settled credits. Cosmetic-only in this pass; collision and stats are unchanged. Preview allocated only while builder open, resources disposed on exit. No freeform mesh editor or individual left/right parts yet.

## Validation
48 unit tests target migration, ownership, paint isolation, calibrated mapping, mock haptic event priority/disable and encounter pacing. Full existing browser regression plus real garage purchase, preview model and saved flight geometry/material gates. Staged custom hull renderer capture. Manual real-controller haptics, Windows performance, visual acceptance and game balance pending. Draft development branch remains unmerged.
