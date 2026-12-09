# Browser extension contract — current v0.0.17 implementation

Chrome/Edge target, Manifest V3, new-tab entry index.html, toolbar.js background service worker, local scripts and assets, script-src 'self'; object-src 'self'. No declared permissions, host permissions, optional permissions, content scripts, tracking or backend. Standalone web and extension use the same shared runtime. Web Locks coordinates active gameplay and local profile transactions; settings and progression are local.

Use the CI ZIP artifact, extract the inner extension ZIP, enable Developer mode in chrome://extensions or edge://extensions, Load unpacked, select the folder containing manifest.json, and open a new tab. The extension intentionally replaces the new-tab page; disable it to revert. Reload the same installed folder when updating and back up your profile before downgrading.

The 17E packager verifies shared file parity, version/manifest, local import paths, archive membership/CRC and SHA-256 readback. These are packaging and static checks, not proof of actual MV3 installation. Owner must verify offline launch, toolbar, multi-tab ownership, browser focus/pause, actual controller, audio and save/restart on Chrome and Edge. See [qualification](QUALIFICATION.md). Store submission and public release require separate owner approval.
