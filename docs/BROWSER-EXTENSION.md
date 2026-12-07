# Browser extension contract

Proposed Chrome and Edge first, Firefox later only after compatibility evaluation. Standalone web uses same runtime.

Manifest V3, chrome_url_overrides.newtab = launcher.html, permissions initially storage only if required. Bundle all executable JS, workers, shaders and decoders locally; verify actual CSP behavior and store policy at release. No host permissions, history, location, clipboard, content scripts or tracking required. No backend.

New tab opens lightweight launcher; Play/Resume is one action. Explicit user interaction activates game focus/audio; do not capture browser address bar or OS shortcuts. Offer toolbar launch/resume as alternate path, plus standalone web. Consider user opt-in for new-tab replacement at install/product design level; browser limitations apply.

Pause and mute on hidden/blur, clear held input, do not simulate accumulated time. One active session across tabs with safe ownership transfer and versioned save commits. Other tabs show resume/takeover prompt without rendering a heavy game. On controller disconnect pause and offer keyboard fallback. On context loss restore or return safely to launcher.

Build locally with reproducible scripts; load unpacked before store packaging. Validate offline, restart, multiple tabs, focus, input, accessibility, CSP, minimum permissions and package size. Store submission is a separate approval gate.
