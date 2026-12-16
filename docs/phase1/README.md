### INSIDE MY MIND — Phase 1 review

Implemented in the existing repository on `feat/inside-my-mind-mvp`. No push, deployment, public route, production configuration change or Phase 2 work.

#### Reviewing the local preview

The Astro development server runs on this VM, bound only to `127.0.0.1`, port `4321`, managed by the local-only `kb-portfolio-local-preview` service. Use the browser in the VM console, not your laptop's localhost. The review browser uses `?quality=low`; normal visits automatically select the existing engine's hardware/software tier. This local process is not configured as a hosted production service or for persistence across a VM rebuild.

- Click the central glass K to open navigation, language and theme controls. Escape closes the menu and returns keyboard focus.
- Use About, Selected Work and Contact links, or scroll through the full page.
- Expand each project's engineering detail with its disclosure control.
- Move the pointer over the footer K, or touch it. Pause motion is available; reduced-motion preferences automatically show a still mark.
- Back to top returns to the hero.
- The contact form retains the real Formspree integration. Sending it manually sends a real inquiry; automated checks intercepted requests and sent no email.

#### Implemented

All nine requested parts: non-blocking loader, hero, introduction, about, expertise, selected work, journey, contact and footer. The homepage has one continuous bordeaux/dark or warm-beige/light field. Amsterdam Four is used for displayed full-name signatures; all other copy uses locally bundled Playfair Display. EN/NL/ES and dark/light/system remain available.

The shared particle coordinator measures loader, hero and footer slots, positioning one persistent canvas rather than creating or remounting separate renderer instances. The existing sampler, shaders, source image and isolated lab component are unchanged. Small backward-compatible engine options control the short formation timing, viewport tier and active/inactive lifecycle. Desktop HIGH requests 12,000 particles (12,625 sampled), mobile HIGH 6,500, LOW 4,800. One BufferGeometry, one Points object and one draw call; no per-frame geometry construction. The engine pauses offscreen, when the tab is hidden, with the user pause control and under reduced motion.

The exact source silhouette, curve proportions and negative spaces match the supplied reference. The deliberate differences are dotted rather than solid fill, subtle idle depth/interaction and theme-aware ink on the shared background. `logo-comparison.png` compares the original with the full-quality GPU result. This is an emissive particle identity graphic, not a photoreal scene; no unrelated lighting rig, PBR models or replacement logo was introduced.

#### Content boundaries

- The AI-powered outbound calling system is anonymous and described as independently designed and built. Its published stack follows the inspected package.json. No client/company name or confidential business operations appear in the homepage.
- BLACKOUT remains an in-development personal project. Its stack is omitted because the inspected fallback data did not establish one.
- Budget Buddy and SDG Dashboard retain the repository's real project descriptions, stacks and source links.
- No product screenshots were available in the inspected assets. Intentional typographic circular compositions are used instead of invented interfaces.
- Existing case-study routes and Supabase/data infrastructure are retained, not deleted or refactored.

#### Verification

- `npm run build`: passed. The existing Three.js bundle still triggers Vite's over-500-kB chunk advisory.
- `npx astro check`: 0 errors, 0 warnings, 2 existing legacy `MediaQueryList.addListener` hints.
- Source sampler: 10 assertions passed, including deterministic original-pixel mapping and invalid/empty boundary cases.
- `scripts/portfolio/verify.py`: 47/47 checks passed. Menu, Escape/focus, outside-click dismissal, anchor navigation, theme/system updates, EN/NL/ES, all sections, four projects, confidentiality exclusions, disclosures, intercepted Formspree error state, one reused canvas, real pointer response, pause/resume, offscreen pause, reduced motion, touch, original-logo fallback and back-to-top were exercised.
- Browser sizes: 1440×900, 768×1024, 390×844 and 320×740. Name bounds and horizontal overflow passed at every size. Desktop, tablet and phone captures were visually reviewed in both themes across the review passes.
- Final built output tested on NVIDIA L4 with HIGH quality: all GPU checks passed; one headroom note. Measured median 59.9 FPS, 0.4% of 798 frames above 25 ms, no frame above 100 ms. Uncapped synchronized median 17.3 ms, p95 17.4 ms: limited additional headroom, not a performance guarantee for other devices.
- No production browser errors or failed requests in the GPU run. The local dev toolbar's stale-module error was resolved by disabling that development-only toolbar. Screenshot tests retain the caret to avoid their own temporary inline input styles interfering with lazy React hydration.

The existing isolated particle lab regression also passed 22/22 checks, including formation, replay, interaction recovery, lifecycle, touch and fallback.

Detailed evidence: `browser-checks.json`, `lab-checks.json`, `gpu-checks.json` and the adjacent final screenshots.

#### Deliberate limits

The hero-to-navigation handoff is a clean slot/scroll handoff, not the deferred Phase 2 morph. A real Formspree success delivery was intentionally not tested. Phone/tablet checks are browser emulation, not physical iPhone/iPad Safari tests. Software-renderer speed in the VM console is not device-performance evidence. No public preview exists, and the separate previously published particle review service was not touched.
