"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GLOBE_RADIUS } from "@/components/contact/data/globeGeo";

interface OrbitSpec {
  radiusX: number;
  radiusY: number;
  tiltX: number;
  tiltZ: number;
  speed: number;
  phase: number;
  color: string;
}

const ORBIT_SPECS: OrbitSpec[] = [
  {
    radiusX: GLOBE_RADIUS * 1.28,
    radiusY: GLOBE_RADIUS * 1.22,
    tiltX: 1.22,
    tiltZ: 0.28,
    speed: 0.24,
    phase: 0.4,
    color: "#00A3FF",
  },
  {
    radiusX: GLOBE_RADIUS * 1.4,
    radiusY: GLOBE_RADIUS * 1.32,
    tiltX: 0.92,
    tiltZ: -0.58,
    speed: -0.17,
    phase: 2.1,
    color: "#087BFF",
  },
  {
    radiusX: GLOBE_RADIUS * 1.19,
    radiusY: GLOBE_RADIUS * 1.19,
    tiltX: 1.46,
    tiltZ: 0.95,
    speed: 0.31,
    phase: 4.3,
    color: "#E8EDF5",
  },
];

function createOrbitLine(spec: OrbitSpec): THREE.LineLoop {
  const curve = new THREE.EllipseCurve(
    0,
    0,
    spec.radiusX,
    spec.radiusY,
    0,
    Math.PI * 2,
    false,
    0,
  );
  const pts2 = curve.getPoints(128);
  const pts3 = pts2.map((p) => new THREE.Vector3(p.x, p.y, 0));
  const geometry = new THREE.BufferGeometry().setFromPoints(pts3);
  const material = new THREE.LineBasicMaterial({
    color: new THREE.Color("#087BFF"),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return new THREE.LineLoop(geometry, material);
}

function updateOrbits(
  lines: THREE.LineLoop[],
  nodes: (THREE.Mesh | null)[],
  elapsed: number,
  opacity: number,
  simplified: boolean,
) {
  const activeCount = simplified ? 2 : lines.length;
  for (let i = 0; i < lines.length; i++) {
    const visible = i < activeCount;
    lines[i].visible = visible;
    const mat = lines[i].material as THREE.LineBasicMaterial;
    mat.opacity = visible ? opacity * (i === 2 ? 0.14 : 0.24) : 0;

    const node = nodes[i];
    if (node) {
      node.visible = visible && opacity > 0.02;
      const spec = ORBIT_SPECS[i];
      const angle = spec.phase + elapsed * spec.speed;
      node.position.set(
        Math.cos(angle) * spec.radiusX,
        Math.sin(angle) * spec.radiusY,
        0,
      );
      const nodeMat = node.material as THREE.MeshBasicMaterial;
      nodeMat.opacity = visible ? opacity * 0.92 : 0;
    }
  }
}

interface GlobeOrbitsProps {
  opacityRef: React.MutableRefObject<number>;
  simplified?: boolean;
}

export function GlobeOrbits({
  opacityRef,
  simplified = false,
}: GlobeOrbitsProps) {
  const nodeRefs = useRef<(THREE.Mesh | null)[]>([]);
  const orbitLines = useMemo(() => ORBIT_SPECS.map(createOrbitLine), []);

  useFrame((state) => {
    updateOrbits(
      orbitLines,
      nodeRefs.current,
      state.clock.getElapsedTime(),
      opacityRef.current,
      simplified,
    );
  });

  return (
    <group>
      {ORBIT_SPECS.map((spec, idx) => (
        <group key={idx} rotation={[spec.tiltX, 0, spec.tiltZ]}>
          <primitive object={orbitLines[idx]} />
          <mesh
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
          >
            <sphereGeometry args={[idx === 2 ? 0.024 : 0.032, 12, 12]} />
            <meshBasicMaterial
              color={spec.color}
              transparent
              opacity={0}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
