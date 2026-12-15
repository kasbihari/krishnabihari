export const vertexShader = /* glsl */ `
  attribute vec3 aCloud;
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uProgress;
  uniform float uDpr;
  uniform float uSize;
  uniform float uMotion;
  uniform vec2 uPointer;
  uniform float uForce;
  varying float vAlpha;
  varying float vWarm;
  void main() {
    float delay = aSeed.x * 0.13 + (position.y + 2.2) * 0.014;
    float t = clamp((uProgress - delay) / (1.0 - delay), 0.0, 1.0);
    float ease = t*t*t*(t*(t*6.0-15.0)+10.0);
    vec3 p = mix(aCloud, position, ease);
    float arc = sin(t * 3.14159265) * (1.0 - t);
    p.xy += vec2(-aCloud.y, aCloud.x) * arc * 0.32;
    p.z += sin(aSeed.y * 6.283 + uTime * 0.28) * (1.0 - ease) * 0.32 * uMotion;
    p.xy += vec2(sin(uTime*0.23+p.y*0.7), cos(uTime*0.19+p.x*0.65)) * mix(0.07, 0.0025, ease) * uMotion;
    p.z += sin(uTime*0.35+aSeed.z*6.283) * 0.018 * ease * uMotion;
    vec2 delta = p.xy - uPointer;
    float distanceToPointer = length(delta);
    float falloff = 1.0 - smoothstep(0.0, 0.72, distanceToPointer);
    p.xy += delta / max(distanceToPointer, 0.025) * falloff * falloff * uForce * 0.22 * ease;
    p.z += falloff * uForce * 0.07 * ease;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = max(1.0, uSize * uDpr * mix(0.7, 1.3, aSeed.y) * mix(0.8, 1.0, ease));
    vAlpha = mix(0.32, 0.86, ease) * mix(0.48, 1.0, aSeed.z);
    vAlpha *= 0.96 + 0.04 * sin(uTime * 0.55 + aSeed.w * 6.283) * uMotion;
    vWarm = aSeed.w;
  }
`;

export const fragmentShader = /* glsl */ `
  varying float vAlpha;
  varying float vWarm;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    if (r > 1.0) discard;
    // Bright, individual cores. The halo stays inside each tiny sprite;
    // no full-screen bloom washing the negative spaces into a glowing blob.
    float core = 1.0 - smoothstep(0.42, 0.88, r);
    float halo = (1.0 - r) * 0.13;
    vec3 color = mix(vec3(0.79, 0.85, 0.91), vec3(1.0, 0.97, 0.92), vWarm);
    gl_FragColor = vec4(color, (core + halo) * vAlpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
