import * as THREE from "three";

export const EARTH_RADIUS = 3.0;

export const LUCKNOW = {
  lat: 26.8467,
  lng: 80.9462,
  label: "LUCKNOW, INDIA",
  subtitle: "SIGNAL ORIGIN",
} as const;

export const EARTH_DEFAULT_CONFIG = {
  radius: EARTH_RADIUS,
  /** Subtle, calm planetary rotation speed (radians/sec). */
  rotationSpeed: 0.015,
  /** Subtle cloud layer drift speed relative to surface (radians/sec). */
  cloudDriftSpeed: 0.022,
  /** Atmospheric Fresnel glow intensity multiplier. */
  atmosphereIntensity: 0.88,
  /** Distant camera Z where the complete full spherical Earth sits dead-center. */
  farCameraDistance: 15.5,
  /** Camera Z distance tuned so the upper hemisphere spans ~70% of viewport height (fov 42°). */
  cameraDistance: 5.95,
  /** Centered horizontally. */
  desktopOffsetX: 0,
  /** Positions the upper hemisphere rising cleanly below the headline while the bottom fades out. */
  desktopOffsetY: -1.7,
} as const;

/**
 * Converts geographic `[lat, lng]` degrees onto a Three.js sphere of radius `r`,
 * matching Three.js `SphereGeometry` equirectangular UV orientation.
 */
export function latLngToVector3(
  lat: number,
  lng: number,
  radius = EARTH_RADIUS,
): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/**
 * Computes the Y-axis rotation angle that faces longitude `lng` directly toward the camera (+Z).
 */
export function getRotationYForLng(lng: number): number {
  const theta = ((lng + 180) * Math.PI) / 180;
  return Math.PI / 2 - theta;
}

export const INDIA_INITIAL_ROTATION_Y = getRotationYForLng(LUCKNOW.lng);
