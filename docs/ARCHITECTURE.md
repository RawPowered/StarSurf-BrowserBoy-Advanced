# Architecture

Status: proposed, not implemented. TypeScript + Three.js + Vite; WebGL 2 baseline. Evaluate WebGPU later only with measured benefit and reliable fallback. Keep dependencies small; no backend required.

## Layout
apps/web and apps/browser-extension consume shared packages for engine, rendering, flight, combat, space, ai, progression, input, audio and ui. Start with a small workspace and split modules only when warranted. assets/source (licensed inputs), assets/optimized (GLB/KTX2 and audio), assets/manifests, shaders, tools/asset-pipeline, tools/benchmarks, tests and docs.

## Runtime contracts
- Fixed timestep simulation (proposed 60 Hz), bounded catch-up and interpolated rendering. Clamp long elapsed time; never simulate hidden-tab backlog.
- Input actions abstract keyboard/gamepad/mouse; release held actions on blur or disconnect.
- Flight uses quaternion orientation and arcade acceleration, drag and stabilization; no orbital physics.
- Data-driven ship/weapon/upgrade definitions; independent render and simulation state.
- Collision broadphase via spatial hash; swept sphere/segment for projectiles; pooled particles and projectiles.
- NPC steering and finite states; evaluate Yuka against small bespoke steering before adoption.
- Director uses threat budget, spawn/despawn distance and cooldown; prevent unseen unavoidable damage.
- Credit awards and purchases are atomic local state transitions. Versioned save schema, migration, validation, backup and corruption recovery.

## Regenerative space
Use integer sector coordinates plus local float position; derive sector seeds from world seed and coordinates. Maintain a capped resident neighborhood (initial 3x3x3), preload ahead within cap, retire behind with hysteresis. Absolute sector coordinates survive floating-origin rebases; shift camera and all active positions together. Planet/scenery placement deterministic; enemies and destructibles may regenerate. Avoid infinite visited-sector maps. Background star/nebula layers are camera-relative with parallax; local planets use LOD and exclusion spheres. Share geometry/materials/textures, instance repeated props, dispose unused owned resources with ref counting. Entity pool exhaustion must degrade gracefully; no silent unbounded allocation.

## Rendering
GLB PBR ships, compressed textures, selective bloom, atmosphere approximation, instanced asteroid meshes, sprite/GPU particles, adaptive pixel ratio, distance LOD and culling. Separate visual quality budgets from combat difficulty. Avoid per-enemy lights; prioritize readability. Handle context loss by pausing and reconstructing resources or safe return to launcher.

## Persistence and browser lifecycle
Storage adapter: extension storage.local or IndexedDB for web; versioned records, one writer, revision checks. Browser tab ownership via supported coordination primitive (evaluate Web Locks/BroadcastChannel); prevent duplicate active simulation or concurrent credit changes. Hide/blur pauses gameplay and audio; resume explicitly. No remote executable code. No required network, account or analytics.

## Build
Pin tested dependency versions and lockfile; deterministic production builds. Separate output bundles with local assets and CSP-compatible scripts/workers/decoders. CI typecheck, lint, unit tests, build, browser smoke tests and license inventory. Publish neither store package nor site until qualified.
