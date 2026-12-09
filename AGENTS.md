# Development directives

Read README and docs/GAME-BIBLE.md, ARCHITECTURE.md, ROADMAP.md, DESIGN-RULES.md, ASSET-LICENSES.md, PERFORMANCE.md and BROWSER-EXTENSION.md before changes. Product directives outrank convenience. This is a standalone arcade shooter, not a full StarSurf simulation.

Keep commits small, scoped and reviewable. Preserve existing work and use branches/PRs for changes after bootstrap. No force pushes, secret commits, remote executable code or unlicensed assets. Public repository: never add private source, credentials, personal data or third-party restricted materials. Do not infer a project license from visibility. Avoid unnecessary frameworks and dependencies; pin versions, record provenance and use local assets.

Maintain bounded memory, pooled entities, testable simulation, data-driven content and shared web/extension runtime. Keep game immediately accessible. No missions, landings, complex NPCs, multiplayer or accounts without explicit owner scope change.

For each implementation milestone: state acceptance criteria, implement smallest playable slice, test, record measured results and remaining defects, update docs and notices. Do not claim hardware/browser qualification unless actually tested. No release publishing or store submission without explicit approval.

## Rule 0 — milestone and map maintenance
Before each pass inspect docs/MILESTONE-BANK.md, docs/SYSTEM-MAP.xml and docs/VARIABLE-MAP.xml. Update the three in the same candidate as changed protected contracts; distinguish measured, proposed and pending evidence. Keep the last verified artifact and exact commit available for rollback. For 17E+ retain release receipts and archive hashes; do not promote a candidate until its own workflow passes. Physical device and owner release approval remain separate.
