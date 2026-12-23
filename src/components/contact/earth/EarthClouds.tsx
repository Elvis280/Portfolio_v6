"use client";

import { useEffect, useRef } from "react";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  EARTH_DEFAULT_CONFIG,
  EARTH_RADIUS,
} from "@/components/contact/earth/geo";

function configureCloudTexture(tex: THREE.Texture) {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
}

interface EarthCloudsProps {
  radius?: number;
  simplified?: boolean;
  reducedMotion?: boolean;
}

export function EarthClouds({
  radius = EARTH_RADIUS,
  simplified = false,
  reducedMotion = false,
}: EarthCloudsProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const cloudMap = useTexture("/textures/earth/earth-clouds.png");

  useEffect(() => {
    configureCloudTexture(cloudMap);
  }, [cloudMap]);

  useFrame((_, delta) => {
    if (reducedMotion || !meshRef.current) return;
    meshRef.current.rotation.y +=
      Math.min(delta, 0.05) * (EARTH_DEFAULT_CONFIG.cloudDriftSpeed - EARTH_DEFAULT_CONFIG.rotationSpeed);
  });

  const segments = simplified ? 36 : 48;

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[radius * 1.011, segments, segments]} />
      <meshStandardMaterial
        map={cloudMap}
        transparent
        opacity={0.22}
        depthWrite={false}
        color="#c8e0ff"
        roughness={1}
        metalness={0}
      />
    </mesh>
  );
}
