# Resource acquisition and licensing

Reuse before rebuilding. This is a candidate register, not a clearance record; no downloads/imports have occurred. Verify each exact upstream revision, asset and license before copying. Public source is not automatically open source.

| Candidate | Source | Intended use | Expected license / gate |
|---|---|---|---|
| Three.js | https://github.com/mrdoob/three.js | Rendering, examples, loaders | MIT; examples assets separately checked |
| Quaternius Ultimate Space Kit | https://quaternius.com/packs/ultimatespacekit.html | Ships and space props | CC0 candidate |
| Kenney Space Kit | https://kenney.nl/assets/space-kit | Prototype ships/props | CC0 candidate |
| Kenney Space Station Kit | https://kenney.nl/assets/space-station-kit | Modular scenery | CC0 candidate |
| Poly Haven | https://polyhaven.com/ | PBR textures and HDRIs | CC0 candidate |
| Solar System Scope textures | https://www.solarsystemscope.com/textures/ | Planet textures | CC BY 4.0 candidate; attribution |
| NASA 3D resources | https://science.nasa.gov/3d-resources/ | Scientific reference and asteroid geometry | Check item-specific rights and restrictions |
| Kenney sci-fi sounds | https://kenney.nl/assets/sci-fi-sounds | Weapons/engines | CC0 candidate |
| Kenney impact sounds | https://kenney.nl/assets/impact-sounds | Hits/destruction | CC0 candidate |
| Kenney interface sounds | https://kenney.nl/assets/interface-sounds | UI feedback | CC0 candidate |
| Yuka | https://github.com/Mugen87/yuka | Steering evaluation | MIT candidate |
| glTF Transform | https://gltf-transform.dev/ | Offline optimization | MIT candidate |
| Vanguard Starfighter | https://github.com/syakubson/vanguard-starfighter | Research reference | Do not copy without verified license |

## Intake workflow
1. Identify requirement and compare candidates; reject unnecessary dependencies.
2. Capture exact source URL, author, version/commit, download date, original license text and hash.
3. Confirm modification, redistribution, commercial use if contemplated, attribution, trademarks and third-party components. Prefer CC0 and permissive code. Hold unknown or incompatible items outside public repo.
4. Inspect geometry, textures, animation, scale, file size, security and performance; reject unsuitable items.
5. Normalize in Blender or glTF tooling, create LODs, compress where useful, preserve source and attribution.
6. Record optimized output hash, modifications, attribution and acceptance test; update THIRD-PARTY-NOTICES before release.

Manifest required fields: id, source_url, author, upstream_revision, source_sha256, license_spdx_or_custom, license_evidence_path, attribution, modifications, output_paths, output_sha256, review_status, reviewer, review_date. No unresolved item may enter shipped build. Project's own code license remains owner decision.
