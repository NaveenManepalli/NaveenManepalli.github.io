import { ease, lerp, ramp } from '../lib/math';

/**
 * Camera keyframes along the scroll timeline (t = scrollY / viewport height).
 * cx/cy: where the focus point sits on screen (0..1), s: zoom, f: world y in focus,
 * yaw: head turn (kept 0 so the face stays front-on), al: cloud opacity.
 */
export interface Cam { cx: number; cy: number; s: number; f: number; yaw: number; al: number }
interface Key extends Cam { t: number }

const KEYS: Key[] = [
  { t: 0,    cx: 0.4,  cy: 0.6,  s: 0.8,  f: 0.4,  yaw: 0, al: 1 },    // hero (face left of centre, about block on the right)
  { t: 0.55, cx: 0.4,  cy: 0.6,  s: 0.8,  f: 0.4,  yaw: 0, al: 1 },
  { t: 1.4,  cx: 0.5,  cy: 0.53, s: 0.46, f: 0.65, yaw: 0, al: 1 },    // inside the card
  { t: 2.4,  cx: 0.5,  cy: 0.53, s: 0.46, f: 0.65, yaw: 0, al: 1 },
  { t: 3.0,  cx: 0.5,  cy: 0.6,  s: 0.8,  f: 0.45, yaw: 0, al: 1 },    // full screen again
  { t: 3.5,  cx: 0.5,  cy: 0.6,  s: 0.8,  f: 0.45, yaw: 0, al: 1 },
  { t: 4.3,  cx: 0.25, cy: 0.5,  s: 1.1,  f: 1.0,  yaw: 0, al: 1 },    // face on the left (15% smaller)
  { t: 7.0,  cx: 0.25, cy: 0.5,  s: 1.16, f: 0.98, yaw: 0, al: 1 },
  { t: 7.8,  cx: 0.75, cy: 0.5,  s: 1.1,  f: 1.0,  yaw: 0, al: 1 },    // face on the right (15% smaller)
  { t: 10.0, cx: 0.75, cy: 0.5,  s: 1.16, f: 0.98, yaw: 0, al: 1 },
  { t: 10.7, cx: 0.5,  cy: 0.72, s: 0.5,  f: 0.3,  yaw: 0, al: 0.45 }, // contact
  { t: 99,   cx: 0.5,  cy: 0.72, s: 0.5,  f: 0.3,  yaw: 0, al: 0.45 },
];

/** Phones: face centred throughout, sized to the card, dimmed behind the content panels. */
const MOBILE_KEYS: Key[] = [
  { t: 0,    cx: 0.5, cy: 0.5,  s: 1.0,  f: 0.4,  yaw: 0, al: 1 },
  { t: 0.55, cx: 0.5, cy: 0.5,  s: 1.0,  f: 0.4,  yaw: 0, al: 1 },
  { t: 1.4,  cx: 0.5, cy: 0.46, s: 0.91, f: 0.65, yaw: 0, al: 1 },
  { t: 2.4,  cx: 0.5, cy: 0.46, s: 0.91, f: 0.65, yaw: 0, al: 1 },
  { t: 3.0,  cx: 0.5, cy: 0.5,  s: 1.0,  f: 0.4,  yaw: 0, al: 1 },
  { t: 3.5,  cx: 0.5, cy: 0.5,  s: 1.0,  f: 0.4,  yaw: 0, al: 1 },
  { t: 4.3,  cx: 0.5, cy: 0.42, s: 1.28, f: 0.95, yaw: 0, al: 0.38 },
  { t: 10.0, cx: 0.5, cy: 0.42, s: 1.28, f: 0.95, yaw: 0, al: 0.38 },
  { t: 10.7, cx: 0.5, cy: 0.78, s: 0.9,  f: 0.3,  yaw: 0, al: 0.35 },
  { t: 99,   cx: 0.5, cy: 0.78, s: 0.9,  f: 0.3,  yaw: 0, al: 0.35 },
];

const FIELDS = ['cx', 'cy', 's', 'f', 'yaw', 'al'] as const;

export function cameraAt(t: number, mobile = false): Cam {
  const keys = mobile ? MOBILE_KEYS : KEYS;
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1].t) i++;
  const A = keys[i], B = keys[i + 1], e = ease(ramp(t, A.t, B.t));
  const out = {} as Cam;
  for (const k of FIELDS) out[k] = lerp(A[k], B[k], e);
  return out;
}
