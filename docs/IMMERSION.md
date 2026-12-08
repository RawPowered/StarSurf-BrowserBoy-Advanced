# Immersion v0.0.16

## Camera and instruments
Chase remains default. Toggle live via B keyboard, D-pad Up standard controller or HUD View button; Flight settings stores camera choice. Camera-local modeled dashboard and canopy rails follow ship roll/pitch/yaw; physical exterior mesh hidden inside to avoid clipping. Hull-specific pilot anchor and cockpit style; custom body/trim colors carry through. Live instrument texture at 10 Hz displays speed, boost, shield, hull, heading, secondary cooldown and hostile target range. Existing HUD targeting remains functional. No cockpit collision proxy change or free head tracking.

## Fleet clashes
When a dreadnought spawns naturally, attempt an escorted reinforcement screen with up to two escorts, two Corsair fighters and two Aegis fighters (up to three friendly relief fighters when hull below 40%, no extra hostile screen). Use existing obstacle clearance and faction logic; one response per capital UID. All share unchanged 24 fighters, 6 allies, 96 hostile projectiles, 2 capitals. Spawn availability and obstructions may limit encounter size. No mission or global fleet state. No automatic rewards from NPC kills.

## Destruction
Each lost capital module detaches a real geometry clone sharing the existing mesh/material resources, tumbles and fades over 6.2 seconds. 18 fixed wreck slots. Four timed escalating blasts at 0, .42, 1.05 and 1.78s after final module destruction; 2 fixed sequence slots, world-rebase safe, independent of reused capital object. Modules stop colliding/firing immediately; detached wrecks are visual-only. Reward state is unchanged; staged effects do not award credits.

## Adaptive rendering
Auto graphics default for new users; existing manual preferences remain. Five quality/render-scale tiers (.60 to 1.20 at reference DPR), using sustained frame-time windows, downgrade after two slow windows and recover after six fast windows with cooldown. Manual low/standard/high remains fixed. Quality only changes resolution and existing planet/effect detail, never combat cap or fixed simulation time. Actual device performance remains to be measured.

## Gates
58 unit tests and original browser gameplay, builder purchase/RGB/preset/layout regressions, plus cockpit camera/instrument data, adaptive integration, capital response, geometry sharing, rebasing, slot reuse, four-stage sequence and no duplicate reward checks. Real controller input, target comfort, frame rate, visual acceptance and balance remain manual playtest gates. No new dependencies, permissions or save schema changes. Draft unmerged.
