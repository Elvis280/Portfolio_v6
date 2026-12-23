"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLOBE_RADIUS } from "@/components/contact/data/globeGeo";
import {
  ATMOSPHERE_FRAGMENT_SHADER,
  ATMOSPHERE_VERTEX_SHADER,
} from "@/components/contact/shaders/earthShaders";

interface GlobeAtmosphereProps {
  opacityRef: React.MutableRefObject<number>;
}

function updateAtmosphere(mesh: THREE.Mesh | null, opacity: number) {
  if (!mesh) return;
  const mat = mesh.material as THREE.ShaderMaterial;
  if (mat?.uniforms) {
    mat.uniforms.uOpacity.value = opacity;
  }
}

export function GlobeAtmosphere({ opacityRef }: GlobeAtmosphereProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(() => ({ uOpacity: { value: 0 } }), []);

  useFrame(() => {
    updateAtmosphere(meshRef.current, opacityRef.current);
  });

  return (
    <mesh ref={meshRef} renderOrder={-1}>
      <sphereGeometry args={[GLOBE_RADIUS * 1.16, 48, 48]} />
      <shaderMaterial
        vertexShader={ATMOSPHERE_VERTEX_SHADER}
        fragmentShader={ATMOSPHERE_FRAGMENT_SHADER}
        uniforms={uniforms}
        side={THREE.BackSide}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}
