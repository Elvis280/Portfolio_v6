"use client";

import { useMemo, useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  EARTH_RADIUS,
  LUCKNOW,
  latLngToVector3,
} from "@/components/contact/earth/geo";

interface EarthMarkerProps {
  radius?: number;
  reducedMotion?: boolean;
}

const _worldPos = new THREE.Vector3();
const _markerDir = new THREE.Vector3();
const _camDir = new THREE.Vector3();

function updateMarkerVisuals(
  anchorObj: THREE.Object3D | null,
  labelEl: HTMLDivElement | null,
  ring1: THREE.Mesh | null,
  ring2: THREE.Mesh | null,
  coreDot: THREE.Mesh | null,
  camera: THREE.Camera,
  elapsed: number,
  reducedMotion: boolean,
) {
  if (!anchorObj) return;

  anchorObj.getWorldPosition(_worldPos);
  _markerDir.copy(_worldPos).normalize();
  _camDir.copy(camera.position).normalize();
  const facing = _markerDir.dot(_camDir);
  const visibleFactor = THREE.MathUtils.smoothstep(facing, 0.08, 0.34);

  if (labelEl) {
    labelEl.style.opacity = visibleFactor.toFixed(3);
    labelEl.style.visibility = visibleFactor > 0.02 ? "visible" : "hidden";
  }

  if (coreDot) {
    const pulse = reducedMotion ? 1 : 0.85 + 0.15 * Math.sin(elapsed * 2.8);
    (coreDot.material as THREE.MeshBasicMaterial).opacity =
      visibleFactor * pulse;
  }

  if (ring1) {
    const t1 = reducedMotion ? 0.35 : (elapsed * 0.45) % 1;
    const s1 = 0.65 + t1 * 2.7;
    ring1.scale.set(s1, s1, 1);
    (ring1.material as THREE.MeshBasicMaterial).opacity =
      (1 - t1) * visibleFactor * 0.72;
  }

  if (ring2) {
    const t2 = reducedMotion ? 0.72 : (elapsed * 0.45 + 0.5) % 1;
    const s2 = 0.65 + t2 * 2.7;
    ring2.scale.set(s2, s2, 1);
    (ring2.material as THREE.MeshBasicMaterial).opacity =
      (1 - t2) * visibleFactor * 0.48;
  }
}

export function EarthMarker({
  radius = EARTH_RADIUS,
  reducedMotion = false,
}: EarthMarkerProps) {
  const anchorRef = useRef<THREE.Group>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const coreDotRef = useRef<THREE.Mesh>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const { camera } = useThree();

  const { surfacePos, tipPos, quat, lineObj } = useMemo(() => {
    const sPos = latLngToVector3(LUCKNOW.lat, LUCKNOW.lng, radius * 1.004);
    const tPos = latLngToVector3(LUCKNOW.lat, LUCKNOW.lng, radius * 1.078);
    const normal = sPos.clone().normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 0, 1),
      normal,
    );

    const lineGeom = new THREE.BufferGeometry().setFromPoints([sPos, tPos]);
    const lineMat = new THREE.LineBasicMaterial({
      color: new THREE.Color("#00A3FF"),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const line = new THREE.Line(lineGeom, lineMat);

    return { surfacePos: sPos, tipPos: tPos, quat: q, lineObj: line };
  }, [radius]);

  useFrame((state) => {
    updateMarkerVisuals(
      anchorRef.current,
      labelRef.current,
      ring1Ref.current,
      ring2Ref.current,
      coreDotRef.current,
      camera,
      state.clock.getElapsedTime(),
      reducedMotion,
    );
  });

  return (
    <group>
      {/* Thin connector line anchored on Lucknow and rising radially outward */}
      <primitive object={lineObj} />

      {/* Glowing electric-blue surface point + dual concentric signal rings */}
      <group ref={anchorRef} position={surfacePos} quaternion={quat}>
        <mesh ref={coreDotRef}>
          <circleGeometry args={[0.036, 24]} />
          <meshBasicMaterial
            color="#E8EDF5"
            transparent
            opacity={1}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Soft electric-blue core halo */}
        <mesh>
          <circleGeometry args={[0.072, 24]} />
          <meshBasicMaterial
            color="#00A3FF"
            transparent
            opacity={0.45}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <mesh ref={ring1Ref}>
          <ringGeometry args={[0.052, 0.068, 36]} />
          <meshBasicMaterial
            color="#00A3FF"
            transparent
            opacity={0.65}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        <mesh ref={ring2Ref}>
          <ringGeometry args={[0.052, 0.066, 36]} />
          <meshBasicMaterial
            color="#087BFF"
            transparent
            opacity={0.45}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Compact HTML marker label tightly tethered to the radial connector tip */}
      <group position={tipPos}>
        <Html
          center
          style={{
            pointerEvents: "none",
            transform: "translate3d(12px, -50%, 0)",
          }}
        >
          <div
            ref={labelRef}
            className="flex items-center gap-2 whitespace-nowrap rounded-md border border-[#087BFF]/42 bg-[#05070B]/82 px-2.5 py-1 backdrop-blur-md"
          >
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#00A3FF]"
            />
            <span className="flex flex-col leading-tight">
              <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#E8EDF5]">
                {LUCKNOW.label}
              </span>
              <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-[#00A3FF]/90">
                {LUCKNOW.subtitle}
              </span>
            </span>
          </div>
        </Html>
      </group>
    </group>
  );
}
