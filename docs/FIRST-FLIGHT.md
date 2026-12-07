# First Flight 0.0.2 — implementation candidate

This branch implements the initial flight-only vertical slice. No missions, fighting, upgrades, credits or NPC behavior are claimed; those are subsequent milestones. Imported CC0 prototype ship is not final hero art. Three.js r180 is pinned with npm integrity; native ES modules and a dependency-minimal Node build substitute temporarily for the proposed TypeScript/Vite pipeline, pending owner acceptance. The browser extension uses no host or other permissions; the new-tab override and toolbar open local bundled pages. No network needed at runtime.

## Install / development
Node 22+ and npm required. Run `npm ci`, `npm run check`, `npm test`, `npm run build`, then `npm start` and visit http://127.0.0.1:4173. Chrome/Edge developer mode > Load unpacked > dist/extension. A new tab opens the launcher; click Launch starship (or press Enter after focusing the page). Do not load the source directory as an extension.

## Controls
WASD / arrow keys pitch/yaw; Q/E roll; R/F throttle/brake; Shift boost; Esc pause; F3 diagnostics. Standard controller left stick pitch/yaw, right stick roll/throttle, A/Cross boost, Start pause/resume. Controller A launches, Y settings, B closes settings. Focus loss pauses; user resumes. Audio optional. Settings persist locally. Full remapping, aim assist, evasive action and controller menu navigation beyond launch/back are deferred. No browser history or telemetry collection.

## Validation
CI is intended to run syntax checks, unit tests, build, headless software-WebGL smoke and package an artifact. Local environment lacked npm/GitHub DNS access; no local full build or GPU/controller hardware certification is claimed. Manual QA: install Chrome/Edge, open/close tabs, confirm focus pause, verify standard controller, test disconnected controller, offline launch, check FPS, context loss and sustained traversal. Inspect initial asset orientation, engine positions, shader quality and planet/asteroid transitions on actual hardware; no visual sign-off yet. First Flight is a review candidate, not a published release.

## Known limits
Sector selection and asteroid allocation are bounded but transitions are provisional; asteroid field regenerates at crossings and is non-collidable in this slice. Planet exclusion is basic and may require tuning. No combat, durable run saves, full remapping, high-score or currency logic yet. No store submission or public deployment. Add long-duration memory and frame-time qualification before declaring endless space complete.
