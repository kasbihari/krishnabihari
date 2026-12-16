### INSIDE MY MIND v2 — local implementation handoff

Branch: `feat/inside-my-mind-v2`, based on Phase 1 `401f368`. Core implementation commit: `48cb35d`; the subsequent verification commit contains the reduced-motion fix and this evidence. No push, merge, deployment or backend provisioning was performed.

### Use the preview

The existing `kb-portfolio-local-preview.service` serves the Astro development preview on this computer, loopback port 4321. The VM console browser is opened to the LOW software-renderer view. Select a brighter particle, use Tab/arrow keys then Enter, or use Explore. Escape closes overlays and restores focus. The glass K menu contains navigation, language and theme controls. Contact retains the existing form.

### Implemented and decisions

- Compact, single-viewport home replaces the scrolling homepage. Original source image and sampling implementation remain unchanged. The K is now monochrome, with an independent restrained pentagon network behind it, coordinated by the existing engine's single animation loop.
- Eight published project/expertise items have permanent numeric anchor IDs, independent of content-array order. Mapping is rebuilt for each particle tier; unmapped content remains available through Explore. Empty categories and unapproved content are absent.
- CPU projection and GLSL are generated/evaluated from one position-equation graph rather than maintained as separate handwritten approximations. It includes formation, per-particle easing, arcs, idle drift, repulsion and actual matrices. `?anchorDebug=1` compares CPU markers against the full GPU vertex shader through transform feedback.
- Exclusive content, Explore, Contact and chat overlays; pointer, touch and keyboard interaction; EN/NL/ES; dark/light/system themes; hidden-page pause, reduced motion and context restoration.
- Chat is intentionally offline until a backend endpoint is configured. Curated questions are stable within a session and open matching content directly. Free text reports unavailability without pretending to generate an AI answer. No client API keys or fabricated backend were added.
- Homepage-only layout flag avoids loading legacy navigation/reveal behavior twice. SharedParticles and case-study implementations are preserved. No new dependency was added.
- Final refinement: after React mounts accessible particle targets, a single redraw aligns them even when reduced motion prevents a subsequent frame. Context restoration clears cached DOM positions. This does not introduce another animation loop.

### Confirmed verification

- `unit-checks.json`: 17 passing assertions, including stable IDs/reordering, tier mapping, duplicates, unmapped fallback, immutable state and shared position mathematics.
- `browser-checks.json`: 50 passing checks, including all published content, real pointer/touch and keyboard actions, overlay switching, themes/languages, lifecycle cleanup, responsive bounds and intercepted Formspree request.
- `still-checks.json`: 17 additional passing checks for fresh reduced-motion load, restored/remounted targets, focus restoration and popup/chat accessibility at 390, 768 and 1440 pixels.
- `lab-checks.json`: 22 passing regressions for the original isolated particle lab.
- `gpu-checks.json`: all 10 checks pass on the final production build, NVIDIA A10G, HIGH quality. Median 59.9 FPS at the 60 Hz cap; uncapped median 0.9 ms, p95 2.5 ms. These are this GPU test's measurements, not a phone performance promise.
- Projection comparison across sampled formation times: largest measured discrepancy 0.003742 CSS pixels; repulsion comparison 0.000069 CSS pixels. Fresh still-mode keyboard target alignment discrepancy 0.000031 CSS pixels.
- Production build succeeds. Astro check: zero errors, zero warnings, two existing deprecated MediaQueryList compatibility hints. Vite retains its large-chunk advisory.
- Desktop, tablet and phone-emulated screenshots inspected. No measured horizontal overflow or name clipping at 1440×900, 768×1024, 390×844 and 320×740. Popup/chat content scrolls internally where needed.

The final HIGH captures and `logo-comparison.png` preserve the original silhouette and negative spaces. Deliberate differences are point-based fill, subtle active points and the separate low-contrast network; no new logo geometry was invented. Debug screenshots show overlapping CPU/GPU markers during formation and repulsion.

### Limits

No live chat backend has been connected or exercised. Contact submission was intercepted to verify its endpoint/payload and error handling; no email was sent and real delivery is not claimed. Responsive Chromium/touch emulation is not physical iPhone/Safari testing. The VM console has no GPU and uses LOW; its live frame rate is not representative of a visitor's hardware. Nothing has been published publicly.

### Created source files

- `src/components/mind/ContactOverlay.tsx`
- `src/components/mind/ContentPopup.tsx`
- `src/components/mind/ExplorePanel.tsx`
- `src/components/mind/MindApp.tsx`
- `src/components/mind/MindCanvas.tsx`
- `src/components/mind/MindChat.tsx`
- `src/components/mind/MindNav.tsx`
- `src/components/mind/Overlay.tsx`
- `src/components/mind/PentagonNetwork.ts`
- `src/i18n/mind.ts`
- `src/lib/mind/anchors.ts`
- `src/lib/mind/chat-adapter.ts`
- `src/lib/mind/content.ts`
- `src/lib/mind/questions.ts`
- `src/lib/mind/state.ts`
- `src/lib/particle-logo/position-equations.ts`
- `src/lib/particle-logo/projection-debug.ts`
- `src/styles/mind.css`

### Modified existing source files

- `src/layouts/Layout.astro`
- `src/lib/particle-logo/engine.ts`
- `src/lib/particle-logo/shaders.ts`
- `src/pages/index.astro`

### Added focused verification files

- `scripts/mind/unit.ts`
- `scripts/mind/verify.py`
- `scripts/mind/verify-still.py`
- `scripts/mind/gpu-inputs.json`
- `scripts/mind/gpu-shots.json`
- Evidence JSON and reviewed screenshots in `docs/v2/`.
