import * as THREE from 'three';
import { sampleLogo, randomGenerator } from './sample';
import { vertexShader, fragmentShader } from './shaders';

export interface ParticleLogoOptions { source: string; onReady?: () => void; onError?: (error: Error) => void; formationDuration?: number; responsiveViewport?: boolean; onController?: (controller: ParticleReview) => void; }
export interface ParticleReview {
  getState: () => Record<string, unknown>;
  replay: () => void;
  seek: (seconds: number) => void;
  freeze: (value: boolean) => void;
  destroy: () => void;
  setActive: (active: boolean) => void;
}
declare global { interface Window { __PARTICLE_LOGO__?: ParticleReview; } }

export async function createParticleLogo(host: HTMLElement, options: ParticleLogoOptions): Promise<() => void> {
  const controller = new AbortController();
  const { signal } = controller;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const coarse = matchMedia('(pointer: coarse)');
  const params = new URLSearchParams(location.search);
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: params.get('quality') !== 'low', powerPreference: 'high-performance' });
  if (!context) throw new Error('WebGL 2 is unavailable; showing the original logo.');
  const debug = context.getExtension('WEBGL_debug_renderer_info');
  const rendererName = debug ? String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : 'WebGL 2';
  const software = /swiftshader|llvmpipe|software/i.test(rendererName);
  const quality = params.get('quality') === 'low' ? 'low' : params.get('quality') === 'high' ? 'high' : software ? 'low' : 'high';
  const low = quality === 'low';
  const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: !low, powerPreference: 'high-performance' });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.setClearColor(0x000000, 0);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4, 4, 3, -3, 0.1, 30);
  camera.position.z = 10;
  let disposed = false, raf = 0, elapsed = motion.matches ? 8 : 0, last = 0, frame = 0;
  let frozen = false, inView = true, lost = false, userPaused = false, active = true;
  let width = 1, height = 1, worldWidth = 8, worldHeight = 6, forceTarget = 0;
  const pointerTarget = new THREE.Vector2(20, 20), parallaxTarget = new THREE.Vector2();
  const image = new Image();
  image.src = options.source;
  try { await image.decode(); } catch {
    renderer.dispose(); context.getExtension('WEBGL_lose_context')?.loseContext();
    throw new Error('The source logo could not be loaded.');
  }
  const sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = image.naturalWidth; sourceCanvas.height = image.naturalHeight;
  const sourceContext = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!sourceContext) { renderer.dispose(); throw new Error('Cannot sample the source image.'); }
  const requested = low ? 4800 : coarse.matches || (options.responsiveViewport ? innerWidth : host.clientWidth) < 600 ? 6500 : 12000;
  let sampled: ReturnType<typeof sampleLogo>;
  try {
    sourceContext.drawImage(image, 0, 0);
    const source = sourceContext.getImageData(0, 0, sourceCanvas.width, sourceCanvas.height);
    sampled = sampleLogo(source.data, source.width, source.height, requested);
  } catch (error) {
    renderer.dispose(); context.getExtension('WEBGL_lose_context')?.loseContext();
    throw error;
  }
  const count = sampled.positions.length / 3;
  const cloud = new Float32Array(count * 3), seeds = new Float32Array(count * 4);
  const random = randomGenerator(1747);
  for (let i = 0; i < count; i++) {
    const theta = random() * Math.PI * 2;
    const radius = 0.25 + Math.pow(random(), 0.7) * 3.8;
    cloud[i * 3] = Math.cos(theta) * radius * 1.25;
    cloud[i * 3 + 1] = Math.sin(theta) * radius * 0.82;
    cloud[i * 3 + 2] = (random() - 0.5) * 5;
    for (let k = 0; k < 4; k++) seeds[i * 4 + k] = random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(sampled.positions, 3));
  geometry.setAttribute('aCloud', new THREE.BufferAttribute(cloud, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  const uniforms = {
    uTime: { value: elapsed }, uProgress: { value: motion.matches ? 1 : 0 },
    uDpr: { value: 1 }, uSize: { value: 2.1 }, uMotion: { value: motion.matches ? 0 : 1 },
    uPointer: { value: new THREE.Vector2(20, 20) }, uForce: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader, fragmentShader, uniforms, transparent: true,
    depthWrite: false, blending: THREE.NormalBlending,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points); host.append(canvas);
  const replayButton = host.parentElement?.querySelector<HTMLButtonElement>('[data-particle-replay]');
  const pauseButton = host.parentElement?.querySelector<HTMLButtonElement>('[data-particle-pause]');
  const status = host.parentElement?.querySelector<HTMLElement>('[data-particle-status]');
  const errors: string[] = [];
  let phase = '';
  function updateStatus(): void {
    const next = motion.matches ? 'Stillness' : elapsed < 1.1 ? 'A field of possibility' : elapsed < 7.2 ? 'Finding form' : 'Every point, in place';
    if (next !== phase) { phase = next; if (status) status.textContent = phase; }
  }
  function render(): void {
    uniforms.uTime.value = elapsed;
    uniforms.uProgress.value = motion.matches ? 1 : THREE.MathUtils.clamp((elapsed - 1.1) / 6.1, 0, 1);
    updateStatus(); renderer.render(scene, camera); frame++;
  }
  function resize(): void {
    const rect = host.getBoundingClientRect();
    width = Math.max(1, rect.width); height = Math.max(1, rect.height);
    const aspect = width / height;
    worldHeight = Math.max(6.6, 5.65 / aspect); worldWidth = worldHeight * aspect;
    camera.left = -worldWidth / 2; camera.right = worldWidth / 2;
    camera.top = worldHeight / 2; camera.bottom = -worldHeight / 2; camera.updateProjectionMatrix();
    const dpr = low ? Math.min(devicePixelRatio, 1) : Math.min(devicePixelRatio, coarse.matches ? 1.5 : 2);
    renderer.setPixelRatio(dpr); renderer.setSize(width, height, false); uniforms.uDpr.value = dpr;
    uniforms.uSize.value = Math.max(1.7, Math.min(2.8, height / worldHeight * 0.022));
    render();
  }
  function canAnimate(): boolean { return !disposed && active && !document.hidden && inView && !motion.matches && !frozen && !lost && !userPaused; }
  function tick(now: number): void {
    raf = 0;
    // Some browser emulators update matches before dispatching the change event.
    // Never leave the cloud stranded when the preference flips mid-formation.
    if (motion.matches && uniforms.uMotion.value !== 0) reducedMotion();
    if (!canAnimate()) { last = 0; return; }
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now; elapsed += dt * (elapsed < 7.2 && options.formationDuration ? 7.2 / options.formationDuration : 1);
    uniforms.uForce.value = THREE.MathUtils.damp(uniforms.uForce.value, forceTarget, 7.5, dt);
    uniforms.uPointer.value.lerp(pointerTarget, 1 - Math.exp(-12 * dt));
    camera.position.x = THREE.MathUtils.damp(camera.position.x, parallaxTarget.x, 3, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, parallaxTarget.y, 3, dt);
    // Parallel camera translation rather than rotation preserves the mark's face.
    render(); raf = requestAnimationFrame(tick);
  }
  function schedule(): void { if (canAnimate() && !raf) { last = 0; raf = requestAnimationFrame(tick); } }
  function resetPointer(): void { forceTarget = 0; parallaxTarget.set(0, 0); }
  function move(event: PointerEvent): void {
    if (motion.matches || userPaused) return;
    if (event.pointerType === 'touch' && event.buttons === 0) return;
    const rect = host.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / width - 0.5, ny = 0.5 - (event.clientY - rect.top) / height;
    pointerTarget.set(nx * worldWidth + camera.position.x, ny * worldHeight + camera.position.y);
    if (forceTarget === 0 && uniforms.uForce.value < 0.01) uniforms.uPointer.value.copy(pointerTarget);
    forceTarget = 1; parallaxTarget.set(nx * 0.055, ny * 0.055);
  }
  function replay(): void {
    if (disposed) return;
    elapsed = motion.matches ? 8 : 0; resetPointer(); uniforms.uForce.value = 0;
    userPaused = false; if (pauseButton) { pauseButton.textContent = 'Pause'; pauseButton.setAttribute('aria-pressed', 'false'); }
    render(); schedule();
  }
  function togglePause(): void {
    userPaused = !userPaused;
    if (pauseButton) { pauseButton.textContent = userPaused ? 'Resume' : 'Pause'; pauseButton.setAttribute('aria-pressed', String(userPaused)); }
    if (userPaused) { cancelAnimationFrame(raf); raf = 0; last = 0; } else schedule();
  }
  function visibility(): void {
    resetPointer(); last = 0;
    if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else schedule();
  }
  function reducedMotion(): void {
    uniforms.uMotion.value = motion.matches ? 0 : 1;
    if (pauseButton) pauseButton.hidden = motion.matches;
    if (motion.matches) { elapsed = 8; resetPointer(); uniforms.uForce.value = 0; camera.position.set(0, 0, 10); cancelAnimationFrame(raf); raf = 0; render(); }
    else schedule();
  }
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0;
    host.parentElement?.classList.remove('is-ready');
    options.onError?.(new Error('Graphics context lost; showing the original logo.'));
  }, { signal });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; options.onReady?.(); render(); schedule(); }, { signal });
  host.addEventListener('pointermove', move, { signal, passive: true });
  host.addEventListener('pointerdown', move, { signal, passive: true });
  host.addEventListener('pointerleave', resetPointer, { signal });
  host.addEventListener('pointerup', (event) => { if (event.pointerType !== 'mouse') resetPointer(); }, { signal });
  host.addEventListener('pointercancel', resetPointer, { signal });
  window.addEventListener('blur', resetPointer, { signal });
  document.addEventListener('visibilitychange', visibility, { signal });
  motion.addEventListener('change', reducedMotion, { signal });
  replayButton?.addEventListener('click', replay, { signal });
  pauseButton?.addEventListener('click', togglePause, { signal });
  const observer = new ResizeObserver(resize); observer.observe(host);
  const intersection = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (!inView) { cancelAnimationFrame(raf); raf = 0; last = 0; } else schedule();
  }); intersection.observe(host);
  function destroy(): void {
    if (disposed) return;
    disposed = true; cancelAnimationFrame(raf); controller.abort(); observer.disconnect(); intersection.disconnect();
    scene.remove(points); geometry.dispose(); material.dispose(); renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    if (window.__PARTICLE_LOGO__ === review) delete window.__PARTICLE_LOGO__;
  }
  const review: ParticleReview = {
    getState: () => ({ quality, renderer: rendererName, count, requested, elapsed, phase, reducedMotion: motion.matches,
      paused: userPaused || document.hidden || !inView || !active, frozen, disposed, progress: uniforms.uProgress.value,
      force: uniforms.uForce.value, pointer: uniforms.uPointer.value.toArray(), camera: camera.position.toArray(),
      width, height, worldWidth, worldHeight, dpr: renderer.getPixelRatio(), frame,
      sourceBounds: sampled.bounds, foreground: sampled.foreground, errors,
      render: { ...renderer.info.render }, memory: { ...renderer.info.memory },
    }), replay,
    seek: (seconds) => { elapsed = Math.max(0, seconds); render(); },
    setActive: (value) => { active = value; if (!value) { cancelAnimationFrame(raf); raf = 0; last = 0; resetPointer(); } else schedule(); },
    freeze: (value) => { frozen = value; if (value) { cancelAnimationFrame(raf); raf = 0; } else schedule(); }, destroy,
  };
  // Deliberately opt-in: no global hook on normal component instances.
  if (params.get('inspect') === '1') window.__PARTICLE_LOGO__ = review;
  resize(); reducedMotion(); options.onController?.(review); options.onReady?.(); schedule();
  return destroy;
}
