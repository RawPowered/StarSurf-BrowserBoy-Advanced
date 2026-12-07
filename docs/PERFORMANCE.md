# Performance and validation

All numbers are proposed targets, not measurements. Establish reference hardware (integrated GPU laptop and midrange desktop), browser versions, resolution and quality before testing.

## Budgets
Warm launcher first paint <=500 ms; aim for play-ready <=2 s warm local launch (measure separately). Compressed initial package <=50 MB; incremental active renderer memory <=512 MB on reference desktop. Standard 1080p target 60 FPS (p95 frame time <= 20 ms); low target 30 FPS (p95 <= 34 ms). Ultra optional, no promise of 120 FPS.

Initial hard caps: resident sectors 27; active combat enemies 64 (lower during first prototype), neutral ships 12, asteroid instances 600, projectiles 512, visual particles 8000, visible regional planets 6. These are experimental upper budgets, not target spawn counts. Tune to evidence; do not change difficulty solely by graphics setting. Pool sizes are explicit; no unbounded queues, sector history or asset cache. Record CPU/GPU estimates and distinguish JS heap from process memory.

## Diagnostics
Local dev HUD: FPS, p50/p95/p99 frame time, draw calls, triangles, active entities, pool use, sectors, resource counts, heap when supported, estimated texture memory, dropped steps, rebase count and spawn/despawn rates. No external telemetry by default.

## Test gates
- Unit: deterministic generation including negative coordinates, sector bounds, rebase invariants, collision tunneling, damage, upgrade transactions, save migrations, pool saturation.
- Browser smoke: WebGL init, resize, start/pause/resume, keyboard, focus, gamepad connect/disconnect, context loss, offline extension load.
- Two-hour continuous seeded traversal: resident count and pool count never exceed caps, no retained sector growth, memory plateaus after warmup (investigate sustained growth >10% over final hour); capture traces.
- Stress: max configured combat population, sustained projectiles, rapid sector crossings; no crashes, bounded frame time.
- Lifecycle: hidden-tab CPU/audio suspension, no catch-up burst, one active simulation and save writer across tabs.
- Saves: browser restart, corrupted data recovery, duplicate award prevention, storage failure handling.
- Accessibility: menu navigation with keyboard and controller; reduced motion and contrast review.
- License: exact upstream evidence and attribution for all shipped third-party items.
- Privacy: no external tracking, no unnecessary permissions, locally packaged executable code.
- Release: clean reproducible build, offline smoke, documented hardware/results, no unresolved critical defects.

Use CI for deterministic tests and manual hardware qualification for GPU/controller behavior. Do not label a build certified without recorded evidence.
