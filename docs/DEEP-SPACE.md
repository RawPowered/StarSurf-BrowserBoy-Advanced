# Deep Space 0.0.12

Visual/environmental P0 pass. Original offline procedural art; no new downloaded assets, dependencies, network requests or permissions. Preserve Combat Arsenal controls, economy, weapon balance, profile, AI, and module/rock damage rules.

## Asteroids
Five deterministic visual mineral classes: carbonaceous, silicate, iron-rich, oxidized and basaltic. Each has a distinct color and anisotropic aspect ratio inside the previous maximum-axis envelope. Shape and tint follow resident identity, remain consistent after refresh/rebase, and carry through primary and secondary fragmentation. Four starter targets retain the established scale; synthetic fixtures default to it. Shared irregular convex hull still drives fracture and collision; visible rind faces have shallow inward microrelief with unchanged edges, planar cut faces and mineral layers. Procedural derivative-based normal perturbation, pits, mineral veins, weathering and variable roughness add surface detail without new texture files. Not five independently sculpted asteroid meshes, nor exact collision against the microscopic relief. No added asteroid/chunk slots.

## Structures
Replace uniform boxes with distinct procedural geometry for docking collars, hub, ring segments, truss-like gantries and supports, pressure habitats, solar arrays, tapered prow, segmented armor, bridge glazing, reactor casing, multi-stage engine nozzles and turret barrels. Shared procedural metal panel seams, weathering and roughness variation. Preserve module locations, HP, collision boxes, reward, turret firing logic, engine behavior and station openings. Detailed geometry is generally within the original module proxies; collisions remain conservative. Capital geometry now shared between the two pooled ships, with separate per-module visibility. Static station meshes remain material-batched and shared. No station interior or new simulation entities.

## Planets
Seeded gas, terrestrial and rocky types preserve existing descriptors and radius. Domain-warped terrain/continental coastlines, ocean shelves, biome and polar/mountain variations, relief shading, crater-like basins, layered gas bands, separate translucent cloud shell for terrestrial bodies, day/night and limb-light approximation, ring gaps and approximate planetary shadow. Low quality removes cloud shell and atmosphere and keeps fallback clouds on surface. Scattering is a stylized approximation, not a full physically based multiple-scattering model; planet terrain is not explorable.

## Qualification
Existing 37 unit tests plus new appearance and convex microrelief tests. Browser checks mineral diversity, geometry relief, cloud quality fallback, shared station/capital geometry, module bounds and all prior flight/physics/weapon/garage regressions. Deterministic frame visual review and packaging. Real hardware GPU frame-time/memory, controller, and artistic acceptance remain pending. No production merge.
