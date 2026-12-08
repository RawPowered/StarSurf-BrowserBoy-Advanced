# StarSurf BrowserBoy Advance

**Open a tab. Launch a starship. Cause absolute chaos.**

A standalone, lighthearted 3D arcade space shooter built for browsers and browser extensions. Fly through seemingly endless space, blast asteroids, fight rival fleets, collect credits and build your hangar. No missions, accounts, lengthy introductions or complicated campaigns.

**Current verified development preview: v0.0.17 — Combat Overdrive 17C.**

17D advanced destruction is under automated qualification.

[Download Combat Overdrive 17C](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/48104349413/artifacts/16185004995) · [Verified source branch](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/tree/feat/combat-overdrive-17c) · [Build and test results](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/48104349413) · [Development pull request](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/pull/1)

![Actual Fleet Wars gameplay: Vanguard-X flying through a belt near a ringed planet and orbital station, with the flight HUD](docs/screenshots/flight-and-fire.jpg)

## Gameplay screenshots

Captured directly from the v0.0.13 browser build at 1280 × 720. The first two images are from a normal game launch driven by automated keyboard inputs; the garage was opened during that same run. The fleet showcase is a separately staged scene rendered by the real game engine, not concept art.

### Flight, mining and exploration

![Actual gameplay with active boost, engine wakes and a targetable detached asteroid fragment](docs/screenshots/boost-and-combat.jpg)

Fly, fire, break apart asteroids and earn credits. Engine wakes, planetary rings, physical obstacles and the live HUD are rendered in real time.

### Fleet Wars — renderer showcase

![Staged in-engine Fleet Wars scene featuring fighters, orbital structures, capital ship and asteroid debris](docs/screenshots/fleet-wars-scene.png)

The verified WebGL renderer showcase demonstrates the faction combat environment, destructible structures and projectile effects. [Capture and test provenance](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/47971820022).

### Starship garage

![Actual garage interface with three ship choices, saved credits and upgrade cards](docs/screenshots/starship-garage.jpg)

Buy ships, unlock heavy weapons and upgrade your systems with locally saved credits. [Keyboard-driven screenshot capture workflow](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/47974963602).

## Combat Overdrive 17A — v0.0.17 verified in CI

This development slice adds four unique Aegis hulls, higher-detail Corsair models and a reinforced civilian cargo hauler. Existing gameplay caps, hitboxes, HP, saves and input contracts are unchanged. See [engineering notes and qualification gates](docs/COMBAT-OVERDRIVE.md). [17A automated verification and package](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/48101375435) passed. [Download 17A](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/48101375435/artifacts/16185949295). 17B subsequently passed CI.

## Combat Overdrive 17B — directional damage verified in CI

Ship-local shield ripples, six-zone hull scarring and health-linked smoke/sparks use existing damage events and particle pools. Existing combat mechanics remain unchanged. See [engineering notes](docs/COMBAT-OVERDRIVE.md).

## Combat Overdrive 17C — spatial combat audio verified in CI

Sixteen procedural sound signatures, directional stereo combat cues, distance filtering, dual-layer engine and bounded prioritized voices. See [engineering notes](docs/COMBAT-OVERDRIVE.md) and the [milestone bank](docs/MILESTONE-BANK.md).

## Combat Overdrive 17D — advanced destruction candidate

Actual fighter component geometry, momentum-based wreckage, class-specific secondary detonations, and eight weapon plasma styles. Cosmetic debris is bounded independently of asteroid fracture and capital modules. See [engineering notes](docs/COMBAT-OVERDRIVE.md).

## Immersion — v0.0.16

[Immersion engineering notes](docs/IMMERSION.md): first-person cockpit, live flight instruments, capital fleet clashes and detached module wrecks, four-stage destruction and adaptive graphics. [Release verification](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/48002124982): 58/58 tests, browser cockpit and fleet regressions, staged renderer capture, all three builder layout gates at 1280 × 720 and package creation passed.

![Actual staged Immersion game renderer](docs/screenshots/immersion-scene.png)

## Ship Forge II — v0.0.15

[Modular component and customization contract](docs/SHIP-FORGE-II.md): interchangeable drive, cockpit, body and weapon hardpoints; performance tradeoffs; custom RGB/finish channels; per-hull build presets. The [verified release workflow](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/47997548638) passed all 53 unit tests, browser gameplay regression, rendered-frame verification and ZIP packaging. The [builder interaction test](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/47997782050) exercised actual component purchases, RGB application, finishes and presets.

![Actual staged Ship Forge II game renderer: custom hull, ion exhaust and matching wakes](docs/screenshots/ship-forge-ii-scene.png)

The following actual UI captures show the compact desktop builder in the verified Immersion workflow.

![forge components — actual browser capture](docs/screenshots/forge-components.jpg)

![forge paint — actual browser capture](docs/screenshots/forge-paint.jpg)

![forge presets — actual browser capture](docs/screenshots/forge-presets.jpg)

The compact desktop layout passed with zero horizontal and vertical overflow across all three tested categories at 1280 × 720.

## Ship Forge — v0.0.14

[Ship Forge design and implementation](docs/SHIP-FORGE.md) adds calibrated controller response, optional event-driven haptics, adaptive battle pacing, and a modular ship builder with independently painted parts and a live 3D preview. The [verified release workflow](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/47986714156) passed 48 unit tests, browser gameplay and saved customization checks, WebGL capture and packaging.

![Ship Forge staged in-engine capture: customized Talon-X wings, graphite body, red wing armor and gold trim](docs/screenshots/ship-forge-scene.png)

Actual staged renderer scene from v0.0.14; the normal-play screenshots above remain from v0.0.13.

## What you can play today

- Responsive 3D chase-camera flight with keyboard and standard gamepad support, proportional throttle, boost, roll and precision mode.
- Regenerating seeded sectors, mineral-rich asteroid formations, planetary atmospheres, rings and orbital stations.
- Progressive asteroid fracture: remove sections and shoot detached chunks into smaller shards.
- Physical contact with rocks, spacecraft and structures; speed-dependent shield/hull damage and temporary directional subsystem impairment.
- Pulse cannon, homing missile, unlockable Rail Lance and Siege Torpedo.
- Corsair raiders, interceptors, coordinated drone swarms, elite gunships and modular dreadnoughts with escorts.
- Independent allied Aegis patrols that fight Corsairs and capital ships. NPC-only kills do not earn player rewards.
- Persistent ship ownership, credit balance, best score and shared garage upgrades. Three hulls with different handling and durability.
- Offline core gameplay, finite active entity pools, floating-origin rebasing and low/standard/high graphics settings.

## Pick your starship

| Starship | Unlock | Shield | Hull | Speed | Turn | Damage |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Vanguard-X — multirole | Included | 100 | 100 | 100% | 100% | 100% |
| Spectre-R — interceptor | 650 CR | 80 | 80 | 124% | 125% | 90% |
| Bastion-M — heavy assault | 1,400 CR | 145 | 160 | 78% | 74% | 118% |

Base statistics before upgrades. Owned ships can be selected for the next run without repurchasing. Mid-run selection does not repair the active ship.

### Arsenal

| Weapon | Unlock | Base damage |
| --- | ---: | ---: |
| Pulse Cannon | Included | 27 |
| Homing Missile | Included | 95 |
| Rail Lance | 450 CR | 165 |
| Siege Torpedo | 850 CR | 240 |

## Get playing

### Chrome / Edge extension

1. Download the [verified Combat Overdrive 17C artifact](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/48104349413/artifacts/16185004995) (GitHub sign-in may be required).
2. Extract the outer artifact ZIP, then extract `StarSurf-BrowserBoy-Advance-0.0.17-extension.zip` into a permanent folder.
3. Open `chrome://extensions` or `edge://extensions`, enable Developer mode and choose **Load unpacked**.
4. Select the extracted folder containing `manifest.json`. Open a new tab and select **Launch starship**.

To update, replace files in the same installed extension folder and reload it. Keep a backup before downgrading; older versions can discard newly added save fields. The extension overrides the new-tab page; disabling it restores the normal browser behavior.

### Build and run locally

The default branch retains the planning baseline; the playable implementation is currently under review on `feat/first-flight`. Use Node.js 22+ and npm.

```sh
git clone --branch feat/first-flight https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced.git
cd StarSurf-BrowserBoy-Advanced
npm ci
npm run check
npm test
npm run build
npm start
```

Open `http://127.0.0.1:4173` for the standalone game. The build produces `dist/web` and `dist/extension`; load the latter as an unpacked extension. The artifact also includes a standalone web ZIP. Serve the web build over localhost or an appropriate web server rather than opening the HTML as a file.

## Flight controls

| Action | Keyboard | Xbox-style standard controller |
| --- | --- | --- |
| Pitch / yaw | WASD or arrows | Left stick |
| Roll | Q / E | Right stick horizontal or LB / RB |
| Throttle / brake | R / F | Right stick vertical |
| Boost | Shift | A |
| Precision flight | Hold Z | Hold L3 |
| Pulse cannon | Space | RT or X |
| Secondary weapon | X | LT |
| Cycle unlocked secondary weapons | V | D-pad Right |
| Evasive roll | C | B |
| Garage | U | Y |
| Pause | Esc | Start |
| Toggle cockpit / chase camera | B | D-pad Up |
| Diagnostics | F3 | View |

The game uses standard Gamepad API mappings. Actual hardware compatibility and controller feel remain subject to manual testing.

## Technical architecture and project status

Three.js r180, native ES modules, WebGL 2, Web Audio, Gamepad API and a minimal Node.js build pipeline. Chrome/Edge Manifest V3 extension pages use locally bundled assets; no host permissions or game account are required. Core gameplay does not require an internet connection after installation.

The active simulation is bounded: 24 combat fighters (including up to 6 allies), 4 civilian spacecraft, 2 capital ships, 3 stations, 180 asteroids, 253 targetable rock fragments, 128 player shots and 96 NPC projectiles. These are design caps, not measured device-memory usage.

**Previous verified v0.0.13 baseline:** 44/44 unit tests, browser gameplay smoke tests, WebGL frame capture, visible-pixel verification and packaging passed in [CI run 47971820022](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/47971820022). The additional screenshots are from [CI run 47974963602](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/47974963602).

The release remains a development preview on an unmerged branch, not a browser-store release. Real-device GPU performance, long-duration memory behavior, physical-controller qualification and final balance remain open. Actions artifacts have a limited retention period; the screenshots in this README are committed files and do not depend on artifact availability.

## Development roadmap

- **Completed through Fleet Wars (v0.0.13):** first flight, combat, garage progression, visual overdrive, fracture fields, physical contacts, orbital structures, heavy weapons, deeper planetary rendering, rival fleets and persistent hangar.
- **Completed in Ship Forge (v0.0.14):** improved controls, optional haptics, adaptive battle pacing and persistent wing/paint customization.
- **Completed in Ship Forge II (v0.0.15):** eight purchasable modular assemblies, live performance tradeoffs, six RGB paint channels, four finishes, custom exhaust effects and three presets per hull.
- **Completed in Immersion (v0.0.16):** first-person cockpit with functional instruments, adaptive graphics, capital fleet clashes and multi-stage capital ship destruction.
- **Combat Overdrive 17A (v0.0.17, CI passed):** [faction spacecraft art and visual regression contract](docs/COMBAT-OVERDRIVE.md). Nine locally authored hull models; no change to combat rules. Manual artistic and physical GPU approval remain outstanding.
- **Combat Overdrive 17B (CI passed):** directional shields, progressive damage visuals and bounded damage vapor/sparks.
- **Combat Overdrive 17C (CI passed):** directional stereo, procedural combat audio, bounded priority voices and engine acoustics.
- **Combat Overdrive 17D (candidate):** actual component breakup, secondary detonations and weapon plasma styles.
- **Next P0 pass:** integrated qualification and packaging. Decals, cinematic camera, targeting and photography follow.

## Documentation

- [Game bible](docs/GAME-BIBLE.md) · [Architecture](docs/ARCHITECTURE.md) · [Design rules](docs/DESIGN-RULES.md)
- [Asset intake and licensing](docs/ASSET-LICENSES.md) · [Performance and validation](docs/PERFORMANCE.md) · [Browser extension contract](docs/BROWSER-EXTENSION.md)
- [Fleet Wars implementation](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/blob/feat/first-flight/docs/FLEET-WARS.md) · [Deep Space](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/blob/feat/first-flight/docs/DEEP-SPACE.md) · [Combat Arsenal](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/blob/feat/first-flight/docs/COMBAT-ARSENAL.md) · [Orbital Frontier](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/blob/feat/first-flight/docs/ORBITAL-FRONTIER.md)
- [Development directives](AGENTS.md) · [Third-party notices](THIRD-PARTY-NOTICES.md)

## Naming and licensing

The repository is named `StarSurf-BrowserBoy-Advanced`; the product name is **StarSurf BrowserBoy Advance**. BrowserBoy is independent of the main StarSurf runtime. Public visibility does not itself grant code redistribution rights; no project-wide code license has been declared. See the asset policy and third-party notices for bundled asset and dependency rights.
