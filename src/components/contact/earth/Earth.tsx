"use client";

import { useEffect, useMemo, useRef } from "react";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { EARTH_RADIUS } from "@/components/contact/earth/geo";

const EARTH_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPos.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const EARTH_FRAGMENT_SHADER = /* glsl */ `
  uniform sampler2D uDayMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uBumpMap;
  uniform vec3 uSunDir;
  uniform float uTime;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(vViewDir);
    vec3 L = normalize(uSunDir);

    vec3 dayColor = texture2D(uDayMap, vUv).rgb;
    vec3 nightColor = texture2D(uNightMap, vUv).rgb;
    float bump = texture2D(uBumpMap, vUv).r;

    // Moody cinematic day tone: darken bright oceans & preserve crisp geographic detail
    float lum = dot(dayColor, vec3(0.299, 0.587, 0.114));
    vec3 darkDay = dayColor * 0.42;
    // Tint oceans toward deep obsidian-navy
    float oceanMask = smoothstep(0.08, 0.24, dayColor.b - dayColor.r);
    vec3 oceanTone = mix(darkDay, vec3(0.015, 0.042, 0.095), 0.72 * oceanMask);
    vec3 surfaceAlbedo = mix(darkDay * (0.85 + 0.3 * bump), oceanTone, oceanMask);

    // Smooth twilight terminator
    float ndl = dot(N, L);
    float dayFactor = smoothstep(-0.22, 0.38, ndl);
    float twilight = smoothstep(-0.26, 0.02, ndl) * (1.0 - smoothstep(0.02, 0.28, ndl));

    // Restrained directional sunlight + richer ambient floor so the curved surface glows naturally
    vec3 ambient = surfaceAlbedo * vec3(0.32, 0.46, 0.72);
    vec3 sunlit = surfaceAlbedo * mix(vec3(0.68, 0.84, 1.0), vec3(1.0, 0.92, 0.84), 0.28) * max(ndl, 0.0) * 1.75;

    // Subtle ocean specular glint facing the light
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 34.0) * oceanMask * max(ndl, 0.0) * 0.42;
    vec3 specColor = vec3(0.38, 0.72, 1.0) * spec;

    // Night-side city lights (warm golden-peach tint, glowing crisply on the dark surface)
    float nightMask = 1.0 - smoothstep(-0.18, 0.25, ndl);
    float cityGlow = pow(max(nightColor.r, max(nightColor.g, nightColor.b)), 0.88);
    float twinkle = 0.94 + 0.06 * sin(uTime * 1.4 + vUv.x * 90.0 + vUv.y * 55.0);
    vec3 lightsCol = mix(vec3(0.96, 0.74, 0.52), vec3(1.0, 0.9, 0.78), cityGlow);
    vec3 cityLights = nightColor * lightsCol * (0.68 + 0.62 * nightMask) * twinkle * 1.65;

    // Restrained warm-peach twilight rim along the terminator
    vec3 terminatorGlow = vec3(0.9, 0.6, 0.44) * twilight * (0.18 + 0.12 * lum);

    // Rich luminous blue Fresnel glow baked directly onto the planetary surface
    float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.35);
    vec3 atmoScatter = mix(vec3(0.03, 0.5, 1.0), vec3(0.18, 0.74, 1.0), fresnel) * fresnel * (0.85 + 0.45 * max(ndl, 0.0));

    vec3 color = ambient + sunlit + specColor + cityLights + terminatorGlow + atmoScatter;

    gl_FragColor = vec4(color, 1.0);
  }
`;

function configureSurfaceTextures(
  dayMap: THREE.Texture,
  nightMap: THREE.Texture,
  bumpMap: THREE.Texture,
) {
  dayMap.colorSpace = THREE.SRGBColorSpace;
  nightMap.colorSpace = THREE.SRGBColorSpace;
  dayMap.anisotropy = 8;
  nightMap.anisotropy = 8;
  bumpMap.anisotropy = 4;
}

interface EarthProps {
  radius?: number;
  simplified?: boolean;
}

export function Earth({
  radius = EARTH_RADIUS,
  simplified = false,
}: EarthProps) {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const [dayMap, nightMap, bumpMap] = useTexture([
    "/textures/earth/earth-day.jpg",
    "/textures/earth/earth-night.jpg",
    "/textures/earth/earth-bump.png",
  ]);

  useEffect(() => {
    configureSurfaceTextures(dayMap, nightMap, bumpMap);
  }, [dayMap, nightMap, bumpMap]);

  const uniforms = useMemo(
    () => ({
      uDayMap: { value: dayMap },
      uNightMap: { value: nightMap },
      uBumpMap: { value: bumpMap },
      // Angle the sun from upper-left front so India shows rich city lights & twilight rim
      uSunDir: { value: new THREE.Vector3(-1.35, 0.65, 0.72).normalize() },
      uTime: { value: 0 },
    }),
    [dayMap, nightMap, bumpMap],
  );

  useFrame((state) => {
    const mat = matRef.current;
    if (mat?.uniforms) {
      mat.uniforms.uTime.value = state.clock.getElapsedTime();
    }
  });

  const segments = simplified ? 44 : 64;

  return (
    <mesh>
      <sphereGeometry args={[radius, segments, segments]} />
      <shaderMaterial
        ref={matRef}
        vertexShader={EARTH_VERTEX_SHADER}
        fragmentShader={EARTH_FRAGMENT_SHADER}
        uniforms={uniforms}
      />
    </mesh>
  );
}
