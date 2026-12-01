import { clamp, ease, lerp, prefersReducedMotion, ramp } from '../lib/math';
import { cameraAt } from './camera';
import { buildCloud, type Cloud } from './pointCloud';
import { MOBILE_MAX_WIDTH, MOBILE_WIDGET_LAYOUT, WIDGET_LAYOUT, WIDGET_ORDER, type SceneRefs } from './sceneRefs';

/**
 * Runs the scroll-driven scene: the photo point cloud, the hero → card → close-up
 * transitions and the floating widgets. It writes styles straight to the DOM nodes in
 * `refs` every animation frame. Returns a cleanup function.
 */
/** how long the dots take to fly together and form the face */
export const INTRO_MS = 2300;

export function startScene(refs: SceneRefs, photoSrc: string, opts: { onCloudReady?: () => void } = {}): () => void {
  const RM = prefersReducedMotion();
  const canvas = refs.cloud;
  if (!canvas) return () => {};
  const ctx = canvas.getContext('2d')!;

  let W = 0, H = 0, DPR = 1, vw = 0, vh = 0, mobile = false;
  let image!: ImageData;
  let cloud: Cloud | null = null, builtAt = 0, raf = 0, alive = true;

  const photo = new Image();
  photo.onload = () => {
    if (!alive) return;
    cloud = buildCloud(photo);
    builtAt = performance.now();
    opts.onCloudReady?.();
  };
  photo.src = photoSrc;

  const resize = () => {
    vw = innerWidth; vh = innerHeight; DPR = Math.min(devicePixelRatio || 1, 1.5);
    mobile = vw < MOBILE_MAX_WIDTH;
    W = canvas.width = Math.round(vw * DPR);
    H = canvas.height = Math.round(vh * DPR);
    image = ctx.createImageData(W, H);
  };

  let mx = -9999, my = -9999, mnx = 0, mny = 0, snx = 0, sny = 0;
  const onMove = (e: PointerEvent) => {
    mx = e.clientX * DPR; my = e.clientY * DPR;
    mnx = (e.clientX / vw) * 2 - 1; mny = (e.clientY / vh) * 2 - 1;
  };
  const onLeave = () => { mx = my = -9999; };

  const t0 = performance.now();
  let ts = 0;

  const frame = (now: number) => {
    const target = scrollY / vh;
    ts += (target - ts) * (RM ? 1 : 0.12);
    if (Math.abs(target - ts) < 0.0005) ts = target;
    const time = (now - t0) / 1000;
    snx += (mnx - snx) * 0.05; sny += (mny - sny) * 0.05;
    const cam = cameraAt(ts, mobile);

    // ---- full-screen stage shrinks into the card (t 0.6 → 1.4) and back (2.4 → 3.0)
    const k = mobile ? 1 : clamp(vh / 860, 0.7, 1);
    const cw = mobile ? Math.min(vw * 0.88, 520) : Math.min(700, vw * 0.6) * k;
    const ch = mobile ? cw * 1.25 : cw * 0.58;
    const ccx = vw / 2, ccy = vh * (mobile ? 0.4 : 0.45);
    const cp = ease(ramp(ts, 0.6, 1.4)) * (1 - ease(ramp(ts, 2.4, 3.0)));
    const { stage, headline, caption, scrollHint, cardText, glow, glow2 } = refs;
    if (stage) {
      const L = lerp(0, ccx - cw / 2, cp), T = lerp(0, ccy - ch / 2, cp);
      const R = lerp(0, vw - (ccx + cw / 2), cp), B = lerp(0, vh - (ccy + ch / 2), cp);
      stage.style.clipPath = cp > 0.001 ? `inset(${T}px ${R}px ${B}px ${L}px round ${lerp(0, 18, cp)}px)` : 'none';
    }

    // ---- hero text fades out, card text fades in
    const heroO = 1 - ramp(ts, 0.12, 0.55);
    if (headline) { headline.style.opacity = String(heroO); headline.style.transform = `translateY(${-ts * 60}px)`; }
    if (caption) caption.style.opacity = String(heroO);
    if (refs.heroAbout) {
      refs.heroAbout.style.opacity = String(heroO);
      refs.heroAbout.style.transform = `translateY(${-ts * 40}px)`;
    }
    if (scrollHint) scrollHint.style.opacity = String(heroO * (1 - ramp(ts, 0, 0.1)));
    if (cardText) {
      cardText.style.opacity = String(ramp(ts, 1.2, 1.45) * (1 - ramp(ts, 2.25, 2.45)));
      cardText.style.top = `${ccy - ch / 2 + 16}px`;
      cardText.style.width = `${cw}px`;
    }

    // ---- floating widgets around the card
    const edges = { left: ccx - cw / 2, right: ccx + cw / 2, center: ccx, top: ccy - ch / 2, bottom: ccy + ch / 2 };
    const parallax = (ts - 1.9) * -50;
    WIDGET_ORDER.forEach((id, i) => {
      const el = refs.widgets[id];
      if (!el) return;
      const o = ease(ramp(ts, 1.15 + i * 0.04, 1.42 + i * 0.04)) * (1 - ease(ramp(ts, 2.2, 2.45)));
      let left: number, top: number, scale: number, depth: number;
      if (mobile) {
        const M = MOBILE_WIDGET_LAYOUT[id];
        if (!M) { el.style.opacity = '0'; el.style.pointerEvents = 'none'; return; }
        scale = M.scale; depth = M.depth;
        left = M.x === 'center' ? edges.center - (el.offsetWidth * scale) / 2 + M.dx : edges.left + M.dx;
        top = edges[M.y] + M.dy;
      } else {
        const L = WIDGET_LAYOUT[id];
        scale = k; depth = L.depth;
        left = edges[L.x] + L.dx * k;
        top = edges[L.y] + L.dy * k;
      }
      el.style.opacity = String(o);
      el.style.pointerEvents = o > 0.5 ? 'auto' : 'none';
      el.style.left = `${left}px`;
      el.style.top = `${top}px`;
      el.style.transform = `translateY(${parallax * depth * (mobile ? 0.4 : 1) + (1 - o) * 24}px) scale(${scale})`;
    });

    // ---- glows follow the head
    const S = cam.s * Math.min(H, W * 1.15) * 0.42, fy = cam.cy * vh;
    if (glow) {
      glow.style.left = `${cam.cx * vw}px`; glow.style.top = `${fy - ((1 - cam.f) * S) / DPR}px`;
      glow.style.transform = `translate(-50%,-50%) scale(${cam.s * 0.95})`; glow.style.opacity = String(cam.al);
    }
    if (glow2) {
      glow2.style.left = `${cam.cx * vw}px`; glow2.style.top = `${fy + ((cam.f + 0.6) * S) / DPR}px`;
      glow2.style.transform = `translate(-50%,-50%) scale(${cam.s})`; glow2.style.opacity = String(cam.al);
    }

    drawCloud(now, time, cam);
    raf = requestAnimationFrame(frame);
  };

  function drawCloud(now: number, time: number, cam: ReturnType<typeof cameraAt>) {
    const data = image.data;
    data.fill(0);
    if (cloud) {
      const { pos, color, bright, hair, start, phase, count } = cloud;
      const S = cam.s * Math.min(H, W * 1.15) * 0.42, cx = cam.cx * W, cy = cam.cy * H, f = cam.f;
      const yaw = cam.yaw + (RM ? 0 : Math.sin(time * 0.35) * 0.03) + snx * 0.12;
      const pitch = (RM ? 0 : Math.sin(time * 0.27) * 0.015) + sny * 0.05;
      const cY = Math.cos(yaw), sY = Math.sin(yaw), cP = Math.cos(pitch), sP = Math.sin(pitch);
      const sz = Math.max(1, Math.min(7, Math.round(S * 0.0048)));
      const amul = 255 * cam.al * (sz > 2 ? 0.9 : 0.75);
      const R2 = (110 * DPR) ** 2, Rr = Math.sqrt(R2);
      const intro = RM ? 1 : ease(clamp((now - builtAt - 100) / INTRO_MS));

      for (let i = 0; i < count; i++) {
        const j = i * 3;
        let x = pos[j], y = pos[j + 1], z = pos[j + 2];
        if (intro < 1) { x = lerp(start[j], x, intro); y = lerp(start[j + 1], y, intro); z = lerp(start[j + 2], z, intro); }
        if (hair[i] === 1 && !RM) { const w = Math.sin(time * 1.7 + phase[i]) * 0.004; x += w; y += w * 0.5; }
        y -= f;
        const x1 = x * cY + z * sY, z1 = -x * sY + z * cY;
        const y2 = y * cP - z1 * sP, z2 = y * sP + z1 * cP;
        const pr = 1 / (1 - z2 * 0.17);
        let sx = cx + x1 * S * pr, sy = cy - y2 * S * pr;
        const dx = sx - mx, dy = sy - my, d2 = dx * dx + dy * dy;
        if (d2 < R2) { // points scatter away from the cursor
          const d = Math.sqrt(d2) || 1, kk = 1 - d / Rr, p = kk * kk * 38 * DPR;
          sx += (dx / d) * p; sy += (dy / d) * p;
        }
        const ix = sx | 0, iy = sy | 0;
        if (ix < 0 || iy < 0 || ix >= W - sz || iy >= H - sz) continue;
        const ia = bright[i] * (0.8 + 0.25 * clamp(z2 + 0.4)) * amul;
        if (ia < 6) continue;
        const r = color[j], g = color[j + 1], b = color[j + 2];
        for (let yy = 0; yy < sz; yy++) {
          let o = ((iy + yy) * W + ix) * 4;
          for (let xx = 0; xx < sz; xx++, o += 4) {
            const a0 = data[o + 3];
            if (a0 === 0) { data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = ia; }
            else {
              const na = a0 + ia, w0 = a0 / na, w1 = ia / na;
              data[o] = data[o] * w0 + r * w1; data[o + 1] = data[o + 1] * w0 + g * w1;
              data[o + 2] = data[o + 2] * w0 + b * w1; data[o + 3] = na;
            }
          }
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  resize();
  addEventListener('resize', resize);
  addEventListener('pointermove', onMove);
  document.addEventListener('pointerleave', onLeave);
  raf = requestAnimationFrame(frame);

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    removeEventListener('resize', resize);
    removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
  };
}
