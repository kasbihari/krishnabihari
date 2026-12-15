### Particle logo — isolated integration

This feature is intentionally additive. `src/pages/lab/particle-logo.astro` is an unlinked, no-index showcase. `src/components/system/ParticleLogo.astro` is the reusable component. The homepage, shared layout, navigation, logo menu, Formspree contact form, data loading and production configuration are not modified.

To integrate later, import `ParticleLogo` into a chosen Astro page and place `<ParticleLogo />` in a container with an explicit height. This PR does **not** perform that production integration. The component accepts `source` and `class` props. A custom source must be same-origin, with an opaque white mark on black; nonwhite/transparent pixels are excluded.

#### Shape and rendering

- Sole shape reference: the user-uploaded 800 × 800 `logo.png`, copied byte-for-byte to `public/images/particle-logo/source.png` and `docs/particle-logo/reference.png`.
- Foreground test: opacity >180 and mean RGB >180. Bounds: x 179–614, y 184–604. No path approximation, dilation, AI-generated redesign or image plane.
- Deterministic cell stratification with eight-candidate local spacing optimization and a minimum separation. Every target is an actual foreground pixel. Both axes use the same scale; negative spaces are never filled by the sampler.
- Desktop HIGH requests 12,000 points (the boundary-covering sampler produces 12,625). Mobile/coarse-pointer HIGH requests 6,500; LOW requests 4,800. These are device/start-size tiers, not a claimed real-time FPS governor. DPR caps: desktop HIGH 2, mobile HIGH 1.5, LOW 1.
- One `BufferGeometry`, one `Points`, one `ShaderMaterial`, one draw call. Particle motion is on the GPU; geometry and typed arrays are allocated once, not rebuilt per frame.
- 1.1 seconds of dispersed atmosphere, then 6.1 seconds of staggered quintic-eased, curved formation, then gentle idle. The same real source coordinates are the final targets.
- Local pointer/touch repulsion: compact 0.72-unit radius, 0.22-unit maximum push, exponential recovery. Camera translation is restrained and remains parallel to the logo; no perspective tilt distorts the mark.
- Small individual sprite halos, ACES tone mapping and sRGB output. No bloom pass smears the holes. PBR meshes, ground, HDRI, physical lights and shadow maps are deliberately absent: this is an abstract emissive-particle graphic, not an architectural scene or game.

#### Accessibility and lifecycle

Reduced-motion preference immediately assembles the mark, disables idle/repulsion/parallax and stops the animation loop. Replay stays still in that mode. Pause/resume and replay are keyboard-operable buttons. Coarse pointers use touch-down/move and release recovery, without trapping vertical page gestures.

WebGL 2 failure or context loss displays the actual source image (fallback only). Context restoration re-enables particles. JavaScript-disabled visitors see the original image. Tab visibility and intersection visibility pause animation; returning does not skip forward through the sequence. The custom element cancels rAF, aborts listeners, disconnects observers, disposes geometry/material/renderer and removes the canvas on disconnection; late initialization is also disposed.

#### Reference and art direction

`https://ennisz.com/` was reachable and inspected visually: sparse dark framing, isolated crisp particles, restrained controls. No assets or symbol geometry were taken from it. The uploaded logo is the only pinned shape reference. Near-black background, warm/cool white microvariation and a tiny bordeaux #9B2335 accent; Amsterdam name typography reuses the existing portfolio font and Playfair Display is bundled locally.

The opening cloud is intentionally not the assembled silhouette. The final mark differs from the reference's solid white fill only by its particulate rendering and subpixel idle movement. Interaction temporarily disturbs a small nearby region and then returns to that target.

#### Reproduce on this Linux computer

```bash
npm ci
npm run build
npx astro check
python3 scripts/particle-logo/stage-review.py /path/to/separate/review/public
```

The staging script copies only the lab HTML and its reachable assets, never the portfolio homepage, case studies or server configuration. Its output can be served statically. Framework JS/CSS filenames are content-hashed; the local Playfair font uses a versioned URL. No API key, service, database or credit-spending route is involved.

Sampling tests: convert the source PNG to raw 800×800 RGBA bytes with Pillow, then run `node scripts/particle-logo/sample.test.mjs /path/to/source.rgba`.

Functional tests: `python3 scripts/particle-logo/functional.py <review-url> <output.json>` attaches to the VM's existing Chrome CDP connection on port 9222 and opens only LOW-tier test contexts. It checks formation, localized input/recovery, replay, pause, visibility, resizing, reduced motion, disposal/remount, touch and WebGL fallback.

GPU verification uses the actual built output:

```bash
abacus-gpu playtest /path/to/separate/review/public \
  --query 'quality=high&inspect=1' --seconds 26 --size 1440x900 \
  --inputs scripts/particle-logo/gpu-inputs.json \
  --shots scripts/particle-logo/gpu-shots.json --phone --out /path/to/results
```

`?inspect=1` exposes an opt-in `window.__PARTICLE_LOGO__` review hook. Ordinary visits expose no global review hook. `?quality=high|low` overrides automatic software-renderer detection without saving settings. No real-device FPS guarantee is made: 60 fps is a target; NVIDIA browser measurements and mobile emulation are reported separately from actual phones.
