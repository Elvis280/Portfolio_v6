import * as THREE from "three";

export type LonLat = [number, number];

export interface GeoFeature {
  type: "Feature";
  id?: string;
  properties?: { name?: string };
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: LonLat[][] | LonLat[][][];
  };
}

export interface GeoCollection {
  type: "FeatureCollection";
  features: GeoFeature[];
}

export const GLOBE_RADIUS = 1.65;
export const LUCKNOW_COORDS: LonLat = [80.9462, 26.8467];
export const INDIA_CENTER_COORDS: LonLat = [78.9629, 20.5937];

/**
 * Converts geographic `[lon, lat]` degrees onto a Three.js sphere of radius `r`,
 * matching Three.js `SphereGeometry` equirectangular UV orientation.
 */
export function latLonToVec3(
  lon: number,
  lat: number,
  radius = GLOBE_RADIUS,
): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lon + 180) * Math.PI) / 180;

  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/**
 * Computes the Y-axis rotation angle that faces `[lon, lat]` directly toward the camera (+Z).
 */
export function getRotationYForLon(lon: number): number {
  const theta = ((lon + 180) * Math.PI) / 180;
  return Math.PI / 2 - theta;
}

function drawPolygonRings(
  ctx: CanvasRenderingContext2D,
  rings: LonLat[][],
  width: number,
  height: number,
) {
  ctx.beginPath();
  for (const ring of rings) {
    for (let i = 0; i < ring.length; i++) {
      const [lon, lat] = ring[i];
      const x = ((lon + 180) / 360) * width;
      const y = ((90 - lat) / 180) * height;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }
  ctx.fill("evenodd");
}

export interface EarthPointData {
  positions: Float32Array;
  isIndia: Float32Array;
  seeds: Float32Array;
  count: number;
  indiaRings: LonLat[][];
}

/**
 * Builds a uniform Fibonacci-lattice 3D particle cloud covering real Earth continents
 * (zero polar bunching), plus an extra dense pass inside India so India reads crisply.
 */
export function buildEarthPointData(
  geo: GeoCollection,
  sampleCount = 19000,
): EarthPointData {
  const width = 1024;
  const height = 512;

  const landCanvas = document.createElement("canvas");
  landCanvas.width = width;
  landCanvas.height = height;
  const landCtx = landCanvas.getContext("2d")!;
  landCtx.fillStyle = "#000000";
  landCtx.fillRect(0, 0, width, height);
  landCtx.fillStyle = "#ffffff";

  const indiaCanvas = document.createElement("canvas");
  indiaCanvas.width = width;
  indiaCanvas.height = height;
  const indiaCtx = indiaCanvas.getContext("2d")!;
  indiaCtx.fillStyle = "#000000";
  indiaCtx.fillRect(0, 0, width, height);
  indiaCtx.fillStyle = "#ffffff";

  const indiaRings: LonLat[][] = [];

  for (const feature of geo.features) {
    const geom = feature.geometry;
    if (!geom) continue;

    const isInd =
      feature.id === "IND" || feature.properties?.name === "India";

    const polyList: LonLat[][][] =
      geom.type === "Polygon"
        ? [geom.coordinates as LonLat[][]]
        : (geom.coordinates as LonLat[][][]);

    for (const poly of polyList) {
      drawPolygonRings(landCtx, poly, width, height);
      if (isInd) {
        drawPolygonRings(indiaCtx, poly, width, height);
        for (const ring of poly) {
          indiaRings.push(ring);
        }
      }
    }
  }

  const landPixels = landCtx.getImageData(0, 0, width, height).data;
  const indiaPixels = indiaCtx.getImageData(0, 0, width, height).data;

  const posArr: number[] = [];
  const indiaArr: number[] = [];
  const seedArr: number[] = [];

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  // Uniform Fibonacci sphere sampling for global continents
  for (let i = 0; i < sampleCount; i++) {
    const y = 1 - (i / (sampleCount - 1)) * 2; // 1 .. -1
    const lat = (Math.asin(Math.max(-1, Math.min(1, y))) * 180) / Math.PI;
    const lonRaw = (((goldenAngle * i) % (Math.PI * 2)) * 180) / Math.PI;
    const lon = lonRaw > 180 ? lonRaw - 360 : lonRaw;

    const px = Math.max(
      0,
      Math.min(width - 1, Math.floor(((lon + 180) / 360) * width)),
    );
    const py = Math.max(
      0,
      Math.min(height - 1, Math.floor(((90 - lat) / 180) * height)),
    );
    const idx = (py * width + px) * 4;

    if (landPixels[idx] > 120) {
      const indFlag = indiaPixels[idx] > 120 ? 1 : 0;
      const r = indFlag ? GLOBE_RADIUS * 1.012 : GLOBE_RADIUS * 1.005;
      const v = latLonToVec3(lon, lat, r);
      posArr.push(v.x, v.y, v.z);
      indiaArr.push(indFlag);
      seedArr.push((i * 0.61803398875) % 1);
    }
  }

  // Extra dense micro-lattice inside India bounding box (6°N–38°N, 68°E–98°E)
  const step = sampleCount > 12000 ? 0.8 : 1.25;
  let extraSeed = 0;
  for (let lat = 6; lat <= 38; lat += step) {
    for (let lon = 68; lon <= 98; lon += step) {
      const px = Math.max(
        0,
        Math.min(width - 1, Math.floor(((lon + 180) / 360) * width)),
      );
      const py = Math.max(
        0,
        Math.min(height - 1, Math.floor(((90 - lat) / 180) * height)),
      );
      const idx = (py * width + px) * 4;
      if (indiaPixels[idx] > 120) {
        const v = latLonToVec3(lon, lat, GLOBE_RADIUS * 1.013);
        posArr.push(v.x, v.y, v.z);
        indiaArr.push(1);
        extraSeed += 0.37123;
        seedArr.push(extraSeed % 1);
      }
    }
  }

  return {
    positions: new Float32Array(posArr),
    isIndia: new Float32Array(indiaArr),
    seeds: new Float32Array(seedArr),
    count: indiaArr.length,
    indiaRings,
  };
}
