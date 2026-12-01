import { clamp, gauss, lerp, smoothstep } from '../lib/math';

/** A point cloud sampled from a photo, stored in flat typed arrays for a fast render loop. */
export interface Cloud {
  count: number;
  pos: Float32Array;    // x,y,z per point (world units, head centre ≈ y 1.05)
  color: Float32Array;  // r,g,b per point
  bright: Float32Array; // 0..1.3 brightness from photo luminance
  hair: Uint8Array;     // 1 = hair point (gets a gentle shimmer)
  start: Float32Array;  // scattered start positions for the intro animation
  phase: Float32Array;  // per-point shimmer phase
}

const LAVENDER = [198, 182, 255];
const MID = [234, 228, 255];
const FILAMENT = [255, 176, 88];

/** lavender at the top of the head → pale → warm filament amber at the chest */
function colorAt(y: number) {
  const u = clamp((1.95 - y) / 3.3);
  if (u < 0.45) return LAVENDER.map((c, i) => lerp(c, MID[i], u / 0.45));
  const t = smoothstep(0.45, 0.8, u);
  return MID.map((c, i) => lerp(c, FILAMENT[i], t));
}

const sq = (v: number) => Math.sqrt(Math.max(0, v));

/**
 * Turns the photo into points. Depth comes from a rough head + neck + torso relief
 * fitted to the 1254×1254 source photo, so the cloud reads as 3D when it moves.
 */
export function buildCloud(img: HTMLImageElement, sampleSize = 420): Cloud {
  const R = sampleSize, srcSize = 1254, sc = srcSize / R, unit = 307;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = R;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, R, R);
  const px = ctx.getImageData(0, 0, R, R).data;

  const P: number[] = [], B: number[] = [], C: number[] = [], K: number[] = [];
  for (let j = 0; j < R; j++) {
    for (let i = 0; i < R; i++) {
      const lum = px[(j * R + i) * 4];
      if (lum < 16) continue; // black background → no point
      const x = (i + Math.random() * 0.5) * sc, y = (j + Math.random() * 0.5) * sc;
      let z = Math.max(
        190 * sq(1 - ((x - 650) / 235) ** 2 - ((y - 260) / 275) ** 2), // head
        y > 360 && y < 640 ? 120 * sq(1 - ((x - 600) / 140) ** 2) : 0,  // neck
        y > 500 ? 240 * sq(1 - ((x - 590) / 480) ** 2) * smoothstep(500, 640, y) : 0, // torso
      );
      if (y > 930) z += 70 * sq(1 - ((x - 640) / 420) ** 2) * smoothstep(930, 1000, y); // crossed arms
      z += 42 * Math.exp(-((x - 688) ** 2) / 700 - ((y - 335) ** 2) / 2200); // nose
      z += lum * 0.06;
      const wy = (300 - y) / unit + 1.05;
      P.push((x - 650) / unit, wy, (z - 150) / unit);
      B.push(Math.min(1.3, Math.pow(lum / 255, 0.5) * 1.45));
      C.push(...colorAt(wy));
      K.push(y < 240 ? 1 : 0);
    }
  }

  const count = K.length;
  const pos = new Float32Array(P);
  const start = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const g = 1.2 + Math.random() * 2.4, dx = gauss(), dy = gauss(), dz = gauss(), l = Math.hypot(dx, dy, dz);
    start[i * 3] = pos[i * 3] + (dx / l) * g;
    start[i * 3 + 1] = pos[i * 3 + 1] + (dy / l) * g;
    start[i * 3 + 2] = pos[i * 3 + 2] + (dz / l) * g;
    phase[i] = Math.random() * 6.283;
  }
  return { count, pos, color: new Float32Array(C), bright: new Float32Array(B), hair: new Uint8Array(K), start, phase };
}
