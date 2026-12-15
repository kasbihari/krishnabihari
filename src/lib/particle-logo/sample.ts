/** Seeded, foreground-only stratification with a short-range exclusion radius.
 * No tracing, vector substitution, silhouette dilation or generated artwork.
 * Coordinates retain the source aspect ratio; every target is a real white pixel.
 */
export function randomGenerator(seed = 0x6b726973): () => number {
  return () => {
    seed |= 0; seed = seed + 0x6d2b79f5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export interface SampledLogo {
  positions: Float32Array;
  pixels: Uint32Array;
  bounds: [number, number, number, number];
  foreground: number;
  width: number;
  height: number;
}

export function sampleLogo(data: Uint8ClampedArray, width: number, height: number, desired: number): SampledLogo {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || data.length !== width * height * 4 || desired < 1) {
    throw new Error('Invalid logo image dimensions or particle count.');
  }
  const white = (i: number): boolean => data[i * 4 + 3] > 180 && (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 3 > 180;
  let x0 = width, y0 = height, x1 = 0, y1 = 0, foreground = 0;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (!white(y * width + x)) continue;
    foreground++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (!foreground) throw new Error('The logo has no opaque white foreground.');
  const random = randomGenerator();
  const cell = Math.max(1, Math.sqrt(foreground / desired));
  const cols = Math.ceil((x1 - x0 + 1) / cell), rows = Math.ceil((y1 - y0 + 1) / cell);
  const buckets: number[][] = Array.from({ length: cols * rows }, () => []);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (white(y * width + x)) buckets[Math.floor((y - y0) / cell) * cols + Math.floor((x - x0) / cell)].push(y * width + x);
  }
  // Random cell order avoids directional bias. Up to eight candidates per cell
  // favour even local coverage while keeping the curved border and holes exact.
  const order = Array.from({ length: buckets.length }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const selected = new Map<number, number>();
  const pixels: number[] = [];
  for (const index of order) {
    const candidates = buckets[index];
    if (!candidates.length) continue;
    const cx = index % cols, cy = Math.floor(index / cols);
    let best = -1, bestDistance = -1;
    for (let attempt = 0; attempt < Math.min(8, candidates.length); attempt++) {
      const candidate = candidates[Math.floor(random() * candidates.length)];
      const x = candidate % width, y = Math.floor(candidate / width);
      let distance = cell * cell * 4;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (cx + dx < 0 || cx + dx >= cols || cy + dy < 0 || cy + dy >= rows) continue;
        const near = selected.get((cy + dy) * cols + cx + dx);
        if (near !== undefined) distance = Math.min(distance, (x - near % width) ** 2 + (y - Math.floor(near / width)) ** 2);
      }
      if (distance > bestDistance) { best = candidate; bestDistance = distance; }
    }
    if (best < 0 || bestDistance < cell * cell * 0.28) continue;
    selected.set(index, best); pixels.push(best);
  }
  const scale = 4.4 / (x1 - x0 + 1), centerX = (x0 + x1) / 2, centerY = (y0 + y1) / 2;
  const positions = new Float32Array(pixels.length * 3);
  pixels.forEach((pixel, i) => {
    positions[i * 3] = (pixel % width - centerX) * scale;
    positions[i * 3 + 1] = (centerY - Math.floor(pixel / width)) * scale;
    positions[i * 3 + 2] = 0; // Exact front-facing target plane; depth is shader-only.
  });
  return { positions, pixels: Uint32Array.from(pixels), bounds: [x0, y0, x1, y1], foreground, width, height };
}
