"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  GLOBE_RADIUS,
  type EarthPointData,
} from "@/components/contact/data/globeGeo";
import {
  CORE_FRAGMENT_SHADER,
  CORE_VERTEX_SHADER,
  PARTICLE_FRAGMENT_SHADER,
  PARTICLE_VERTEX_SHADER,
} from "@/components/contact/shaders/earthShaders";

interface EarthSurfaceProps {
  pointData: EarthPointData | null;
  opacityRef: React.MutableRefObject<number>;
  indiaHighlightRef: React.MutableRefObject<number>;
  simplified?: boolean;
}

function updateUniforms(
  coreMesh: THREE.Mesh | null,
  pointsObj: THREE.Points | null,
  elapsed: number,
  opacity: number,
  indiaHighlight: number,
) {
  if (coreMesh) {
    const mat = coreMesh.material as THREE.ShaderMaterial;
    if (mat?.uniforms) {
      mat.uniforms.uOpacity.value = opacity;
    }
  }
  if (pointsObj) {
    const mat = pointsObj.material as THREE.ShaderMaterial;
    if (mat?.uniforms) {
      mat.uniforms.uTime.value = elapsed;
      mat.uniforms.uOpacity.value = opacity;
      mat.uniforms.uIndiaHighlight.value = indiaHighlight;
    }
  }
}

export function EarthSurface({
  pointData,
  opacityRef,
  indiaHighlightRef,
  simplified = false,
}: EarthSurfaceProps) {
  const coreRef = useRef<THREE.Mesh>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const coreUniforms = useMemo(() => ({ uOpacity: { value: 0 } }), []);

  const particleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointSize: { value: simplified ? 3.8 : 4.2 },
      uOpacity: { value: 0 },
      uIndiaHighlight: { value: 0 },
    }),
    [simplified],
  );

  const pointsGeometry = useMemo(() => {
    if (!pointData) return null;
    const geom = new THREE.BufferGeometry();
    geom.setAttribute(
      "position",
      new THREE.BufferAttribute(pointData.positions, 3),
    );
    geom.setAttribute(
      "aIsIndia",
      new THREE.BufferAttribute(pointData.isIndia, 1),
    );
    geom.setAttribute("aSeed", new THREE.BufferAttribute(pointData.seeds, 1));
    return geom;
  }, [pointData]);

  useFrame((state) => {
    updateUniforms(
      coreRef.current,
      pointsRef.current,
      state.clock.getElapsedTime(),
      opacityRef.current,
      indiaHighlightRef.current,
    );
  });

  const segments = simplified ? 44 : 64;

  return (
    <group>
      {/* Inner obsidian-navy occlusion sphere (gives real 3D spherical volume) */}
      <mesh ref={coreRef} renderOrder={0}>
        <sphereGeometry args={[GLOBE_RADIUS * 0.996, segments, segments]} />
        <shaderMaterial
          vertexShader={CORE_VERTEX_SHADER}
          fragmentShader={CORE_FRAGMENT_SHADER}
          uniforms={coreUniforms}
          transparent
          depthWrite
        />
      </mesh>

      {/* Uniform Fibonacci 3D continent & India particle-dot matrix */}
      {pointsGeometry && (
        <points ref={pointsRef} geometry={pointsGeometry} renderOrder={1}>
          <shaderMaterial
            vertexShader={PARTICLE_VERTEX_SHADER}
            fragmentShader={PARTICLE_FRAGMENT_SHADER}
            uniforms={particleUniforms}
            transparent
            depthWrite={false}
            depthTest
            blending={THREE.AdditiveBlending}
          />
        </points>
      )}
    </group>
  );
}
