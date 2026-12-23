export interface CheckpointWindow {
  /** Normalized scroll progress [0..1] when checkpoint starts entering */
  enterStart: number;
  /** Progress when checkpoint is fully open and readable */
  activeStart: number;
  /** Progress when checkpoint begins exiting */
  activeEnd: number;
  /** Progress when checkpoint finishes clipping out */
  exitEnd: number;
}

/**
 * Computes tightly packed, slightly overlapping scroll windows for every checkpoint
 * so there are zero empty dead-air screens between milestones.
 */
export function buildCheckpointWindows(count: number): CheckpointWindow[] {
  if (count <= 0) return [];
  const windows: CheckpointWindow[] = [];
  const startPad = 0.12;
  const endPad = 0.36;
  const usable = 1 - startPad - endPad;
  const slot = usable / count;

  for (let i = 0; i < count; i++) {
    const base = startPad + i * slot;
    windows.push({
      enterStart: base,
      activeStart: base + slot * 0.22,
      activeEnd: base + slot * 0.76,
      exitEnd: base + slot,
    });
  }
  return windows;
}

/**
 * Returns clean normalized snap targets covering intro, every active checkpoint,
 * closing outro, and the calm dissolve into Contact.
 */
export function getSnapPoints(windows: CheckpointWindow[]): number[] {
  const points: number[] = [0.062]; // Centered intro resting peak
  for (const w of windows) {
    points.push((w.activeStart + w.activeEnd) * 0.5);
  }
  points.push(0.682); // "The journey continues" resting peak
  points.push(1.0); // Contact Earth settled
  return points;
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / Math.max(edge1 - edge0, 0.0001));
  return t * t * (3 - 2 * t);
}

/**
 * Centered intro sequence:
 * 0.03 -> 0.07: clip-reveal in as box opens
 * 0.07 -> 0.12: brief readable pause
 * 0.12 -> 0.165: clip out as hyperspace ignites
 */
export function computeIntroState(progress: number): {
  opacity: number;
  scale: number;
  blurPx: number;
} {
  const p = clamp01(progress);
  // Emerge immediately out of the expanding Archive galaxy with zero extra stop
  const fadeIn = smoothstep(0.0, 0.04, p);
  const fadeOut = smoothstep(0.085, 0.13, p);
  const opacity = fadeIn * (1 - fadeOut);
  const scale = 0.96 + fadeIn * 0.04 + fadeOut * 0.05;
  const blurPx = (1 - fadeIn) * 3 + fadeOut * 8;
  return { opacity, scale, blurPx };
}

/**
 * Centered closing outro ("The journey continues."):
 * 0.64 -> 0.665: clip-reveal in cleanly AFTER Checkpoint 4 exits (0.64)
 * 0.665 -> 0.70: hold crisp over pure dark starry sky (0% whiteout)
 * 0.70 -> 0.725: dissolve cleanly BEFORE star whiteout starts (0.725)
 */
export function computeOutroState(progress: number): {
  opacity: number;
  scale: number;
  blurPx: number;
} {
  const p = clamp01(progress);
  const fadeIn = smoothstep(0.64, 0.665, p);
  const fadeOut = smoothstep(0.7, 0.725, p);
  const opacity = fadeIn * (1 - fadeOut);
  const scale = 0.96 + fadeIn * 0.04 - fadeOut * 0.06;
  const blurPx = (1 - fadeIn) * 4 + fadeOut * 6;
  return { opacity, scale, blurPx };
}

/**
 * Stage entry box clip-reveal disabled so Journey enters cleanly at full viewport.
 */
export function computeEntryBox(progress: number): {
  active: boolean;
  insetY: number;
  insetX: number;
  boxRadius: number;
  scale: number;
} {
  void progress;
  return { active: false, insetY: 0, insetX: 0, boxRadius: 0, scale: 1 };
}

/**
 * Builds an organic, non-uniform light-burst `clip-path: polygon(...)`
 * expanding from the center (50% 50%) out past all four corners.
 * Harmonics make tendrils of light surge ahead unevenly as they flood the viewport.
 */
export function buildLightFloodClipPath(expand: number): string {
  const e = clamp01(expand);
  if (e <= 0.002) return "polygon(50% 50%, 50% 50%, 50% 50%)";
  if (e >= 0.995) return "none";

  const pts: string[] = [];
  const count = 36;
  // Base radius grows far enough past 70.7% (half-diagonal) that even lagging valleys clear corners
  const baseR = Math.pow(e, 0.92) * 108;
  // Irregularity is strongest mid-expansion, softening as light saturates the full frame
  const wobbleStrength = Math.sin(e * Math.PI) * 0.42 + (1 - e) * 0.16;

  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const harmonic =
      0.52 * Math.sin(angle * 3 + 0.4) +
      0.3 * Math.cos(angle * 5 - 1.1) +
      0.18 * Math.sin(angle * 7 + 2.3);
    const r = baseR * (1 + harmonic * wobbleStrength);
    const x = 50 + Math.cos(angle) * r;
    const y = 50 + Math.sin(angle) * r;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }

  return `polygon(${pts.join(", ")})`;
}

/**
 * Exit transition after the final checkpoint:
 *  - Hyperspace tunnel & stars recede calmly
 *  - Non-uniform light floods outward from the center until it fills every corner
 *  - The gray dotted globe emerges cleanly at the center of that light
 */
export function computeExitAtmosphere(progress: number): {
  tunnelOpacity: number;
  lightExpand: number;
  lightClipPath: string;
  whiteOpacity: number;
  globeOpacity: number;
  globeScale: number;
  beaconFade: number;
} {
  const p = clamp01(progress);
  const collapse = smoothstep(0.725, 0.82, p);
  const tunnelOpacity = 1 - collapse * 0.86;
  const lightExpand = smoothstep(0.725, 0.82, p);
  const lightClipPath = buildLightFloodClipPath(lightExpand);
  const whiteOpacity = lightExpand > 0.005 ? 1 : 0;
  const globeReveal = smoothstep(0.78, 0.84, p);
  const globeOpacity = globeReveal;
  const globeScale = 0.68 + globeReveal * 0.32;
  const beaconFade = 1 - smoothstep(0.7, 0.76, p);
  return {
    tunnelOpacity,
    lightExpand,
    lightClipPath,
    whiteOpacity,
    globeOpacity,
    globeScale,
    beaconFade,
  };
}

export interface SpaceTravelState {
  /** Extra warp streak surge for Phase 1-2 [0..1] */
  warpSurge: number;
  /** Subtle blue-white vanishing-point streak glow at peak warp [0..1] */
  warpFlash: number;
  /** Galaxy starfield opacity (stays vivid in warp, disperses cleanly in emergence) */
  tunnelOpacity: number;
  /** Dark celestial backdrop (contact-bg.webp) reveal [0..1] */
  backdropOpacity: number;
  /** Earth visibility [0..1] */
  earthOpacity: number;
  /** Earth approach scale (distant 0.14 -> settled 1.0) */
  earthScale: number;
  /** Subtle vertical rise in % as Earth settles from distant center into final horizon poise */
  earthYPercent: number;
  /** Staggered Arrival UI weights [0..1] */
  headlineOpacity: number;
  railsOpacity: number;
  emailOpacity: number;
}

/**
 * 5-Phase continuous space-travel sequence after "The journey continues." (~0.715):
 *  1. Departure  (0.715 -> 0.765): Hyperspace tunnel accelerates
 *  2. Warp       (0.755 -> 0.835): Stars stretch into blue-white light trails
 *  3. Emergence  (0.815 -> 0.885): Trails disperse, revealing the distant Earth
 *  4. Approach   (0.860 -> 0.940): Camera approaches; Earth scales up into its horizon frame
 *  5. Arrival    (0.915 -> 0.990): Headline, social brace rails, and email capsule appear in sequence
 */
export function computeSpaceTravelState(progress: number): SpaceTravelState {
  const p = clamp01(progress);

  // Phase 1 & 2: Warp surge accelerates sharply after outro fades, then disperses smoothly
  const warpIn = smoothstep(0.715, 0.775, p);
  const warpOut = smoothstep(0.81, 0.875, p);
  const warpSurge = warpIn * (1 - warpOut);
  const warpFlash = Math.sin(clamp01((p - 0.73) / 0.12) * Math.PI) * warpIn * (1 - warpOut * 0.85);

  // Phase 3: Star trails gradually disperse cleanly into dark cosmic backdrop
  const tunnelFade = smoothstep(0.815, 0.895, p);
  const tunnelOpacity = 1 - tunnelFade * 0.92;
  const backdropOpacity = smoothstep(0.825, 0.905, p);

  // Phase 3 & 4: Distant Earth fades in gently dead-center and grows as camera approaches
  const earthOpacity = smoothstep(0.81, 0.885, p);
  const approach = smoothstep(0.825, 0.94, p);
  // Ease-out exponential approach feels like real deceleration arriving at a planet
  const approachEase = 1 - Math.pow(1 - approach, 2.35);
  const earthScale = 0.14 + approachEase * 0.86;
  const earthYPercent = (1 - approachEase) * -8;

  // Phase 5: Sequential Arrival reveals
  const headlineOpacity = smoothstep(0.912, 0.948, p);
  const railsOpacity = smoothstep(0.935, 0.968, p);
  const emailOpacity = smoothstep(0.955, 0.988, p);

  return {
    warpSurge,
    warpFlash,
    tunnelOpacity,
    backdropOpacity,
    earthOpacity,
    earthScale,
    earthYPercent,
    headlineOpacity,
    railsOpacity,
    emailOpacity,
  };
}

/**
 * Returns normalized warp speed ∈ [0.02..1.0].
 * Calm during intro, ignites into warp corridors, slows softly during checkpoints,
 * calms for "The journey continues.", then SURGES sharply for the Departure -> Warp sequence
 * before smoothly decelerating into Arrival.
 */
export function computeTunnelSpeed(
  progress: number,
  windows: CheckpointWindow[],
): number {
  const p = clamp01(progress);
  // Launch at the exact handoff speed leaving ArchiveIndex's galaxy portal (0.70)
  const launch = smoothstep(0.0, 0.05, p);
  const outroEase = 1 - smoothstep(0.635, 0.705, p) * 0.82;
  let speed = (0.7 + launch * 0.3) * outroEase;

  for (let i = 0; i < windows.length; i++) {
    const w = windows[i];
    const slowIn = smoothstep(w.enterStart, w.activeStart, p);
    const slowOut = 1 - smoothstep(w.activeEnd, w.exitEnd, p);
    const hold = slowIn * slowOut;
    speed *= 1 - hold * 0.72;
  }

  // Departure -> Warp acceleration burst, then smooth brake into Emergence
  const surgeIn = smoothstep(0.715, 0.78, p);
  const surgeOut = smoothstep(0.825, 0.895, p);
  const departureBurst = surgeIn * (1 - surgeOut);
  speed = Math.max(speed, 0.08 + departureBurst * 0.92);

  // Final calm brake on arrival
  if (p > 0.86) {
    speed *= 1 - smoothstep(0.86, 0.94, p) * 0.88;
  }

  return Math.max(0.02, Math.min(1, speed));
}

/**
 * Computes card visibility weight ∈ [0..1] and subtle offset direction for a checkpoint.
 */
export function computeCheckpointState(
  progress: number,
  w: CheckpointWindow,
): { visibility: number; enterT: number; exitT: number } {
  const p = clamp01(progress);
  const enterT = smoothstep(w.enterStart, w.activeStart, p);
  const exitT = smoothstep(w.activeEnd, w.exitEnd, p);
  const visibility = enterT * (1 - exitT);
  return { visibility, enterT, exitT };
}
