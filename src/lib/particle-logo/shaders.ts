import { positionGLSL } from './position-equations';

export const vertexShader = /* glsl */ `
  ${positionGLSL}
  attribute float aAnchorIndex;
  uniform float uActiveAnchor;
  uniform float uHoverAnchor;
  varying float vAnchor;
  varying float vHighlight;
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
    vec4 animated = particlePosition(position, aCloud, aSeed, uTime, uProgress, uMotion, uPointer, uForce);
    vec3 p = animated.xyz;
    float ease = animated.w;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = max(1.0, uSize * uDpr * mix(0.7, 1.3, aSeed.y) * mix(0.8, 1.0, ease));
    vAlpha = mix(0.32, 0.86, ease) * mix(0.48, 1.0, aSeed.z);
    vAlpha *= 0.96 + 0.04 * sin(uTime * 0.55 + aSeed.w * 6.283) * uMotion;
    vWarm = aSeed.w;
    vAnchor = step(0.5, aAnchorIndex);
    vHighlight = vAnchor * max(1.0-step(0.1,abs(aAnchorIndex-uActiveAnchor)),1.0-step(0.1,abs(aAnchorIndex-uHoverAnchor)));
    gl_PointSize *= mix(1.0, 2.4, vAnchor) * mix(1.0, 1.25, vHighlight);
    vAlpha = mix(vAlpha, 0.95, vAnchor);
    vAlpha *= 1.0 + vHighlight * sin(uTime*1.5) * 0.04 * uMotion;
  }
`;

export const fragmentShader = /* glsl */ `
  uniform float uMonochrome;
  uniform vec3 uInk;
  varying float vAnchor;
  varying float vHighlight;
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
    color = mix(color, uInk, uMonochrome);
    gl_FragColor = vec4(color, (core + halo) * vAlpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
