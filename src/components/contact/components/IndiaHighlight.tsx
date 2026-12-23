"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  GLOBE_RADIUS,
  LUCKNOW_COORDS,
  latLonToVec3,
  type LonLat,
} from "@/components/contact/data/globeGeo";

interface IndiaHighlightProps {
  indiaRings: LonLat[][];
  highlightRef: React.MutableRefObject<number>;
  opacityRef: React.MutableRefObject<number>;
}

/**
 * Builds both a crisp thin outline AND a glowing TubeGeometry ribbon around India
 * so the border reads boldly on Windows WebGL (where LineBasicMaterial linewidth is capped at 1px).
 */
function buildIndiaBorderObjects(rings: LonLat[][]): {
  lines: THREE.Line[];
  tubes: THREE.Mesh[];
} {
  const lines: THREE.Line[] = [];
  const tubes: THREE.Mesh[] = [];

  for (const ring of rings) {
    if (ring.length < 3) continue;
    const points = ring.map(([lon, lat]) =>
      latLonToVec3(lon, lat, GLOBE_RADIUS * 1.016),
    );

    // Crisp cool-white/cyan core outline
    const lineGeom = new THREE.BufferGeometry().setFromPoints(points);
    const lineMat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#E8EDF5"),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    lines.push(new THREE.Line(lineGeom, lineMat));

    // Luminous electric-blue tube border for real thickness
    const curve = new THREE.CatmullRomCurve3(points, true);
    const tubeGeom = new THREE.TubeGeometry(curve, Math.min(220, points.length * 2), 0.0085, 6, true);
    const tubeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#00A3FF"),
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    tubes.push(new THREE.Mesh(tubeGeom, tubeMat));
  }

  return { lines, tubes };
}

function updateHighlight(
  lines: THREE.Line[],
  tubes: THREE.Mesh[],
  beaconGroup: THREE.Group | null,
  pulseRing1: THREE.Mesh | null,
  pulseRing2: THREE.Mesh | null,
  coreDot: THREE.Mesh | null,
  elapsed: number,
  alpha: number,
) {
  const shimmer = 0.88 + 0.12 * Math.sin(elapsed * 2.2);

  for (let i = 0; i < lines.length; i++) {
    (lines[i].material as THREE.LineBasicMaterial).opacity = alpha * 0.72 * shimmer;
  }
  for (let i = 0; i < tubes.length; i++) {
    (tubes[i].material as THREE.MeshBasicMaterial).opacity = alpha * 0.82 * shimmer;
  }

  if (!beaconGroup) return;
  beaconGroup.visible = alpha > 0.02;

  if (coreDot) {
    (coreDot.material as THREE.MeshBasicMaterial).opacity =
      alpha * (0.88 + 0.12 * Math.sin(elapsed * 3.2));
  }

  if (pulseRing1) {
    const t1 = (elapsed * 0.55) % 1;
    const s1 = 0.65 + t1 * 2.8;
    pulseRing1.scale.set(s1, s1, 1);
    (pulseRing1.material as THREE.MeshBasicMaterial).opacity =
      (1 - t1) * alpha * 0.7;
  }

  if (pulseRing2) {
    const t2 = (elapsed * 0.55 + 0.5) % 1;
    const s2 = 0.65 + t2 * 2.8;
    pulseRing2.scale.set(s2, s2, 1);
    (pulseRing2.material as THREE.MeshBasicMaterial).opacity =
      (1 - t2) * alpha * 0.48;
  }
}

export function IndiaHighlight({
  indiaRings,
  highlightRef,
  opacityRef,
}: IndiaHighlightProps) {
  const beaconGroupRef = useRef<THREE.Group>(null);
  const pulseRing1Ref = useRef<THREE.Mesh>(null);
  const pulseRing2Ref = useRef<THREE.Mesh>(null);
  const coreDotRef = useRef<THREE.Mesh>(null);

  const { lines, tubes } = useMemo(
    () => buildIndiaBorderObjects(indiaRings),
    [indiaRings],
  );

  const { beaconPos, beaconQuat } = useMemo(() => {
    const pos = latLonToVec3(
      LUCKNOW_COORDS[0],
      LUCKNOW_COORDS[1],
      GLOBE_RADIUS * 1.024,
    );
    const normal = pos.clone().normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      normal,
    );
    return { beaconPos: pos, beaconQuat: quat };
  }, []);

  useFrame((state) => {
    const alpha = Math.max(
      0,
      Math.min(1, highlightRef.current * opacityRef.current),
    );
    updateHighlight(
      lines,
      tubes,
      beaconGroupRef.current,
      pulseRing1Ref.current,
      pulseRing2Ref.current,
      coreDotRef.current,
      state.clock.getElapsedTime(),
      alpha,
    );
  });

  return (
    <group renderOrder={2}>
      {tubes.map((tube, i) => (
        <primitive key={`tube-${i}`} object={tube} />
      ))}
      {lines.map((lineObj, i) => (
        <primitive key={`line-${i}`} object={lineObj} />
      ))}

      {/* Lucknow, India location pulse */}
      <group ref={beaconGroupRef} position={beaconPos} quaternion={beaconQuat}>
        <mesh ref={coreDotRef}>
          <circleGeometry args={[0.032, 24]} />
          <meshBasicMaterial
            color="#E8EDF5"
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh ref={pulseRing1Ref}>
          <ringGeometry args={[0.046, 0.059, 32]} />
          <meshBasicMaterial
            color="#00A3FF"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
        <mesh ref={pulseRing2Ref}>
          <ringGeometry args={[0.046, 0.056, 32]} />
          <meshBasicMaterial
            color="#087BFF"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </group>
  );
}
