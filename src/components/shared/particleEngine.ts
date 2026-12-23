import * as THREE from "three";

/**
 * Shared GLSL point-particle utilities matching the About portrait engine
 * (`PortraitParticles.tsx`) — soft Gaussian micro-dots, cool blue-white starlight
 * highlights, organic floating drift, localized cursor repulsion, and scroll-driven
 * convergence.
 */
export const UNIVERSE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uAssemble;
  uniform float uConverge;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform float uActiveCluster;

  attribute vec3 aBasePos;
  attribute vec3 aScatterPos;
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aSeed;
  attribute float aAlpha;
  attribute float aCluster;
  attribute float aClusterB;
  attribute float aFixed;

  varying vec3 vColor;
  varying float vAlpha;
  varying float vHighlight;
  varying float vSeed;

  void main() {
    float assemble = smoothstep(0.0, 1.0, uAssemble);
    float converge = smoothstep(0.0, 1.0, uConverge);

    float movable = 1.0 - aFixed;
    float hasB = step(-0.5, aClusterB);
    float isBridge = hasB;

    // Subtle organic starlight drift while scattered (matches PortraitParticles.tsx)
    vec3 scatterDrift = vec3(
      sin(uTime * 0.35 + aSeed * 19.3) * 0.14,
      cos(uTime * 0.28 + aSeed * 13.7) * 0.14,
      sin(uTime * 0.22 + aSeed * 7.1) * 0.1
    ) * (1.0 - assemble);

    // Wide organic random drift across the screen (bridge filaments stay tighter; fixed node domes stay locked)
    float speedX = 0.18 + fract(aSeed * 11.3) * 0.34;
    float speedY = 0.15 + fract(aSeed * 17.7) * 0.3;
    float ampX = mix(1.35, 0.032, isBridge);
    float ampY = mix(0.88, 0.032, isBridge);
    vec3 drift = vec3(
      sin(uTime * speedX + aSeed * 31.7) * ampX + cos(uTime * speedY * 0.63 + aSeed * 9.1) * ampX * 0.35,
      cos(uTime * speedY + aSeed * 23.3) * ampY + sin(uTime * speedX * 0.57 + aSeed * 13.9) * ampY * 0.35,
      sin(uTime * 0.24 + aSeed * 7.1) * 0.25
    );

    // Simultaneous smooth convergence from full-screen scatter to exact targets (matches PortraitParticles.tsx)
    vec3 assembledPos = aBasePos + drift * movable * (1.0 - converge * 0.7);
    vec3 pos = mix(aScatterPos + scatterDrift, assembledPos, assemble);

    // Localized cursor repulsion mirroring About's in-flight particle interaction
    // (disabled on fixed cluster node domes so they never move with the cursor)
    float interact = uMouseActive * movable * smoothstep(0.25, 0.65, assemble) * (1.0 - converge);
    if (interact > 0.001) {
      vec2 toP = pos.xy - uMouse;
      float dist = length(toP);
      float radius = 1.35;
      if (dist < radius && dist > 0.0001) {
        float falloff = 1.0 - dist / radius;
        float push = falloff * falloff * 0.24 * interact;
        pos.xy += normalize(toP) * push;
        pos.z += push * 0.6;
      }
    }

    // Subtle convergence toward center leading calmly into Featured Projects
    vec3 centerTarget = vec3(
      sin(aSeed * 31.1) * 0.45,
      cos(aSeed * 27.4) * 0.28,
      sin(aSeed * 11.7) * 0.22
    );
    pos = mix(pos, centerTarget, converge * 0.72);

    // Highlight active cluster AND any bridge particle connected to it (aCluster or aClusterB)
    float hasActive = step(-0.5, uActiveCluster);
    float matchesA = 1.0 - step(0.25, abs(aCluster - uActiveCluster));
    float matchesB = hasB * (1.0 - step(0.25, abs(aClusterB - uActiveCluster)));
    float isActive = max(matchesA, matchesB);

    // Bridges stay very quiet when idle and glow vividly in full color when a connected cluster is hovered/selected
    float idleBridgeAlpha = mix(1.0, 0.28, isBridge);
    float activeMult = mix(0.2, mix(1.24, 1.85, isBridge), isActive);
    float dimFactor = mix(idleBridgeAlpha, activeMult, hasActive);

    // Morph smoothly from cool blue-white starlight to exact cluster colors (matches PortraitParticles.tsx)
    vec3 starTint = mix(
      vec3(0.92, 0.95, 1.0),
      vec3(0.45, 0.70, 1.0),
      fract(aSeed * 7.31)
    );
    vec3 tinted = mix(aColor, starTint, mix(0.24, 0.06, isBridge));
    vec3 morphed = mix(starTint, tinted, smoothstep(0.18, 0.72, assemble));

    vColor = mix(morphed, vec3(0.45, 0.74, 1.0), converge * 0.55);
    float enterAlpha = mix(0.45, 1.0, smoothstep(0.03, 0.4, assemble));
    vAlpha = aAlpha * enterAlpha * dimFactor * (1.0 - smoothstep(0.72, 1.0, converge) * 0.45);
    vHighlight = mix(0.0, isActive, hasActive);
    vSeed = aSeed;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    // Star-scale morph matching PortraitParticles.tsx (0.55 -> 1.0)
    float starScale = mix(0.55, 1.0, smoothstep(0.05, 0.72, assemble));
    float boost = mix(1.0, mix(1.22, 1.48, isBridge), vHighlight);
    gl_PointSize = aSize * starScale * boost * uPixelRatio * (5.2 / max(-mvPosition.z, 0.1));
  }
`;

export const UNIVERSE_FRAGMENT_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vHighlight;
  varying float vSeed;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft Gaussian falloff identical in feel to PortraitParticles.tsx
    float edgeStart = mix(0.04, 0.16, smoothstep(0.45, 0.9, vAlpha));
    float alpha = (1.0 - smoothstep(edgeStart, 0.5, d)) * clamp(vAlpha, 0.0, 1.0);
    if (alpha <= 0.004) discard;

    // Gentle twinkle on the brightest constellation core dots
    float twinkle = step(0.86, vSeed) * 0.25;
    vec3 coreColor = mix(vColor, vec3(0.96, 0.98, 1.0), twinkle + vHighlight * 0.18);

    gl_FragColor = vec4(coreColor, alpha);
  }
`;

export function createUniverseParticleMaterial(pixelRatio: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(pixelRatio, 1.5) },
      uAssemble: { value: 1 },
      uConverge: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
      uMouseActive: { value: 0 },
      uActiveCluster: { value: -1 },
    },
    vertexShader: UNIVERSE_VERTEX_SHADER,
    fragmentShader: UNIVERSE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.NormalBlending,
  });
}

export function syncUniverseUniforms(
  material: THREE.ShaderMaterial,
  state: {
    elapsed: number;
    assemble: number;
    converge: number;
    mouseX: number;
    mouseY: number;
    mouseActive: number;
    activeCluster: number;
  },
) {
  material.uniforms.uTime.value = state.elapsed;
  material.uniforms.uAssemble.value = state.assemble;
  material.uniforms.uConverge.value = state.converge;
  material.uniforms.uMouse.value.set(state.mouseX, state.mouseY);
  material.uniforms.uMouseActive.value = state.mouseActive;
  material.uniforms.uActiveCluster.value = state.activeCluster;
}

/** Deterministic PRNG so SSR/CSR particle coordinates never drift or mismatch */
export function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
