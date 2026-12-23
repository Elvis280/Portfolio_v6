export const CORE_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.7);

    // Subtle deep obsidian-navy body that cleanly occludes back-hemisphere dots
    vec3 centerCol = vec3(0.018, 0.028, 0.052);
    vec3 edgeCol = vec3(0.025, 0.14, 0.34);
    vec3 rimGlow = vec3(0.03, 0.48, 1.0);

    // Delicate latitude / longitude graticule whisper
    float lonLine = smoothstep(0.493, 0.5, abs(fract(vUv.x * 18.0) - 0.5));
    float latLine = smoothstep(0.493, 0.5, abs(fract(vUv.y * 9.0) - 0.5));
    float graticule = max(lonLine, latLine) * 0.14;

    vec3 color = mix(centerCol, edgeCol, pow(1.0 - ndotv, 1.4));
    color += vec3(0.04, 0.32, 0.72) * graticule * (0.45 + 0.55 * fresnel);
    color += rimGlow * fresnel * 0.58;

    gl_FragColor = vec4(color, uOpacity);
  }
`;

export const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aIsIndia;
  attribute float aSeed;

  uniform float uTime;
  uniform float uPointSize;
  uniform float uIndiaHighlight;

  varying float vIndia;
  varying float vFacing;
  varying float vTwinkle;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vec3 viewNormal = normalize(normalMatrix * normalize(position));
    vec3 viewDir = normalize(-mvPosition.xyz);

    float ndotv = clamp(dot(viewNormal, viewDir), 0.0, 1.0);
    vFacing = ndotv;
    vIndia = aIsIndia;
    vTwinkle = 0.72 + 0.28 * sin(uTime * 1.9 + aSeed * 37.0);

    float sizeBoost = mix(1.0, 1.48, aIsIndia * uIndiaHighlight);
    float distScale = 5.4 / max(-mvPosition.z, 1.5);
    gl_PointSize = uPointSize * sizeBoost * distScale * (0.85 + 0.15 * ndotv);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;
  uniform float uIndiaHighlight;

  varying float vIndia;
  varying float vFacing;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft crisp circular bokeh dot
    float alphaShape = smoothstep(0.5, 0.12, d);

    vec3 electricBlue = vec3(0.03, 0.48, 1.0);
    vec3 brightBlue = vec3(0.0, 0.68, 1.0);
    vec3 coolWhite = vec3(0.91, 0.94, 0.98);

    float baseMask = mix(0.45, 1.0, smoothstep(0.05, 0.65, vFacing));
    vec3 continentColor = mix(electricBlue, brightBlue, vFacing * 0.65) * vTwinkle;

    float indStrength = vIndia * uIndiaHighlight;
    vec3 indiaColor = mix(brightBlue, coolWhite, 0.32 + 0.2 * vTwinkle);
    vec3 finalColor = mix(continentColor, indiaColor, indStrength);

    float finalAlpha = alphaShape * uOpacity * baseMask * mix(0.88, 1.0, indStrength);
    gl_FragColor = vec4(finalColor, finalAlpha);
  }
`;

export const ATMOSPHERE_VERTEX_SHADER = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const ATMOSPHERE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    float rim = clamp(1.0 - max(dot(normalize(-vNormal), normalize(vViewDir)), 0.0), 0.0, 1.0);
    float glow = pow(rim, 3.2) * 0.85;
    vec3 blue = mix(vec3(0.03, 0.48, 1.0), vec3(0.0, 0.66, 1.0), rim);
    gl_FragColor = vec4(blue, glow * uOpacity);
  }
`;
