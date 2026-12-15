import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
const code = ts.transpileModule(readFileSync(new URL('../../src/lib/particle-logo/sample.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ES2022 } }).outputText;
const { sampleLogo } = await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`);
const rgba = new Uint8ClampedArray(readFileSync(process.argv[2]));
const a = sampleLogo(rgba, 800, 800, 12000), b = sampleLogo(rgba, 800, 800, 12000);
assert.deepEqual(a.pixels, b.pixels, 'sampling is deterministic');
assert.deepEqual(a.bounds, [179, 184, 614, 604]);
assert(a.pixels.length > 10000 && a.pixels.length < 13000, 'thousands of individual points');
assert.equal(new Set(a.pixels).size, a.pixels.length, 'no duplicate target pixels');
for (const i of a.pixels) assert((rgba[i * 4] + rgba[i * 4 + 1] + rgba[i * 4 + 2]) / 3 > 180 && rgba[i * 4 + 3] > 180, 'all targets inside original white foreground');
for (let i = 0; i < a.pixels.length; i++) {
  const x = a.pixels[i] % 800, y = Math.floor(a.pixels[i] / 800);
  assert(Math.abs(a.positions[i * 3] - (x - 396.5) * 4.4 / 436) < 1e-6);
  assert(Math.abs(a.positions[i * 3 + 1] - (394 - y) * 4.4 / 436) < 1e-6, 'one uniform scale on both axes');
}
assert.throws(() => sampleLogo(new Uint8ClampedArray(16), 2, 2, 2), /no opaque white/);
assert.throws(() => sampleLogo(rgba, 0, 800, 12000), /Invalid/);
assert.throws(() => sampleLogo(rgba, 800, 800, 0), /Invalid/);
const single = sampleLogo(new Uint8ClampedArray([255,255,255,255]), 1, 1, 1);
assert.equal(single.pixels.length, 1);
assert([...single.positions].every(Number.isFinite));
console.log(JSON.stringify({ checks: ['determinism','source bounds','particle count','unique pixels','white-only targets','exact uniform pixel mapping','empty input','invalid dimensions','invalid count','single-pixel boundary'], passed: 10, points: a.pixels.length, foreground: a.foreground, bounds: a.bounds }, null, 2));
