# Combat Overdrive v0.0.17 — development qualification

## Last verified baseline
- Commit: 45e2d9bcb679d596929d97bf80595bf798ca9f87 (17D).
- [CI run](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/48122270230), [artifact](https://github.com/RawPowered/StarSurf-BrowserBoy-Advanced/actions/runs/48122270230/artifacts/16196350649); 71 tests passed, zero failures.
- Offline Web Audio: 16 signatures, left/right isolation, finite output, normalized render peak 0.409331. This is a synthetic stereo render, not loudness, headphone or subjective sound acceptance.
- Real headless WebGL browser smoke, faction gallery, damage and destruction captures, builder interactions and scene pixel checks all passed.
- Nine NPC templates: six material batches each, 1,636–2,560 triangles per hull; eight fighter wreck templates preserve original vertex counts. 97,514 triangles in one baseline smoke frame; not peak or FPS.
- Captured [staged framebuffer](screenshots/combat-overdrive-17d-scene.png) inspected; screenshot is a deterministic scene rather than a recording of unscripted play.

## 17E automated exit gates
| Gate | Acceptance |
|---|---|
| Source and assets | Syntax, pinned version and asset integrity checks pass |
| Unit | All test cases pass |
| Audio | Offline stereo output and event routing pass |
| WebGL | Existing combat, movement, builder, storage, shader, cockpit, faction, damage and destruction assertions pass |
| Capacity | 12 synthetic rounds with 24 fighters, 96 hostile bolts, 128 player shots, 48 pickups, 32 fighter wrecks and six sequences; no overflow or duplicate credit |
| Traversal | Four forced origin crossings through real Game.step; resident sectors and scenery stay within caps |
| Lifecycle | Wreck expiry, no scene topology growth, pause resets clock; renderer resource counts remain within explicit post-warmup tolerance |
| Visual | Gameplay, faction, damage, destruction and builder captures; existing pixel checks retained |
| Package | Shared files byte-identical, manifest/authority and static local module paths checked, reproducible ZIP metadata/order, archive readback, hashes and exact source commit receipt |
| Release status | Candidate until exact workflow succeeds; retain 17D as rollback, no merge/store publication |

The stress fixture replenishes player vitals and uses scripted spawn/kill calls; it does not measure player survivability or organic encounter balancing. It uses SwiftShader headless and deliberately forced crossings. Renderer object counts are not process/GPU bytes, and no physical FPS is certified.

## Owner playtest and physical acceptance
Run the verified unpacked extension in Chrome and Edge on Windows, and the standalone build via localhost. Record browser version, GPU, resolution, quality tier, controller and audio device. Keep existing profile backup and use a disposable browser profile for clean installation checks.

1. Start, pause, resume, open a second tab, verify one active simulation, background audio stops, and reload preserves credits and custom ship. Disable the extension to restore new-tab behavior.
2. Disconnect network after installation; launch and play. Check developer console for failed requests, CSP errors or shader errors. Test actual MV3 new-tab and toolbar paths.
3. Fly keyboard and physical controller, primary/secondary weapons, boost, evade, view toggle, garage and menu navigation; confirm haptics and disconnected-controller fallback.
4. Verify each faction, weapon signature and hull damage stage. Test with stereo headphones, mute, boosts and rapid volleys. Check that critical damage cues are audible without uncomfortable peaks.
5. Destroy all four classes, both factions, asteroid chunks and capital modules. Check debris readability, award uniqueness, smoke, sequence timing, reduced motion and low quality. Fighter wrecks are cosmetic.
6. Run 30 minutes of organic combat and traversal, then a two-hour seeded soak on reference hardware. Record p50/p95/p99 frame time and memory after warmup, dropped simulation steps, draw calls, triangles and pool counts. Investigate sustained memory growth >10% over final hour. Target standard 1080p 60 FPS and p95 <=20 ms; low target 30 FPS and p95 <=34 ms; these are targets, not achieved values.
7. Save screenshots and diagnostics, document failures and retest the exact commit. Public distribution requires owner acceptance and separate approval.

## Install and verify candidate artifact
Extract the outer Actions artifact. Compare both inner ZIPs against SHA256SUMS.txt; release-receipt.json records source commit, package sizes and hashes, common-file count, and the runtime receipt. In PowerShell use Get-FileHash -Algorithm SHA256 on each ZIP and compare. Use the extracted extension directory containing manifest.json with Developer mode > Load unpacked. For web, serve the extracted directory over localhost; do not double-click index.html (ES modules require an HTTP origin).

Local developer sequence:
```sh
npm ci --ignore-scripts
npm run check
npm test
npm run build
node tools/audio-smoke.mjs
npm run smoke
npm run qualify
npm run visual
python3 tools/package_release.py --require-runtime
```
Chrome is required for browser tests; Python 3 is required for package generation. Artifact expiration follows Actions retention. No store submission, release tag or main merge is implied.
