# Performance and validation — current implementation

Targets, not measured hardware outcomes: warm launcher first paint <=500 ms, warm launch <=2 s, compressed initial package <=50 MB, incremental active renderer memory <=512 MB, standard 1080p 60 FPS/p95 <=20 ms, low 30 FPS/p95 <=34 ms. Record hardware and browser for every measurement.

## Implemented limits
| Resource | Limit |
|---|---:|
| Resident sectors | 27 |
| Planets / asteroid instances | 6 / 180 |
| Fighter / allied / neutral slots | 24 / 6 (within 24) / 4 |
| Player / hostile shots | 128 / 96 |
| Pickups | 48 |
| Shootable asteroid chunks | 253 |
| Stations / capitals | 3 / 2 |
| Fighter wrecks / sequences | 32 / 6 |
| Capital wrecks / sequences | 18 / 2 |
| Explosion billboards / micro-fragments | 32 / 18 |
| Spark / vapor / wake samples | 512 / 384 / 192 |
| Effect voices / shield ripples | 16 / 3 |
| NPC hull material batches | 6 each |

17D measured in CI: 71/71 unit tests, 1,636–2,560 triangles per NPC hull, baseline smoke frame 97,514 triangles, all four renderer captures and offline stereo passed. Artifact outer archive: 7,789,701 bytes. These are headless regression measurements, not physical FPS or VRAM.

17E adds 12 capacity rounds, 720 fixed simulation steps plus four forced crossings, bounded active pools, unchanged scene topology and explicit renderer-resource drift thresholds (warmup max plus max of 24 objects or 15% geometries; four or 10% textures). Report actual receipt; no extrapolation to long-run memory. Graphics quality uses adaptive tiers and never changes combat balance. Local diagnostics expose draw calls, triangles, FPS, entity counts, geometry/texture counts, dropped steps and combat/audio pools.

## Acceptance
Retain all prior unit, browser, storage, visual, license and package checks. A real Chrome/Edge offline MV3 test, physical controller/haptic and headphone test, sustained 30-minute play, two-hour seeded soak and hardware frame-time/memory traces are separate owner qualification gates. Investigate sustained memory growth >10% over final hour. See [qualification](QUALIFICATION.md). No hardware performance certification from SwiftShader.
