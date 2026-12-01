import { clamp, ease, prefersReducedMotion } from '../lib/math';

/**
 * "Agents build the page": every element marked with data-reveal starts hidden. A flock of
 * cursors roams the screen like birds from the first screen. One field at a time, a cursor leaves the
 * wave, drags a crop box over the next field — a line first, then down — the content opens
 * inside the box, and the cursor floats back. While the stage moves between screens the whole
 * swarm gathers at the centre, then comes back out to open the new screen.
 *
 * Scroll hold: while any field on screen is still unopened, scrolling further down is blocked
 * (scrolling up stays free) — every screen is fully built before you can move past it.
 *
 *   data-reveal="type"  crop, then the element's text streams in character by character
 *   data-reveal="box"   crop only (containers, canvases, images, live-updating widgets)
 *
 * A child target waits until its nearest parent target has finished cropping.
 */

type Mode = 'type' | 'box';
type State = 'wait' | 'fly' | 'crop' | 'hold' | 'type' | 'done';

interface TextSlot { node: Text; full: string }
interface Agent {
  el: HTMLDivElement; id: number;
  x: number; y: number; tx: number; ty: number; vx: number; vy: number; rot: number;
  job: Job | null; idleAt: number;
}
interface Job {
  el: HTMLElement; mode: Mode; state: State; parent: Job | null;
  agent: Agent | null; t: number; dur: number; seenAt: number;
  texts: TextSlot[]; total: number; box: HTMLDivElement | null; tag: HTMLElement | null;
  /** current crop geometry, so helper cursors can ride along the box */
  geo: { l: number; t: number; w: number; h: number } | null;
}

export interface AgentStats { active: number; agents: number; done: number; total: number; ended: boolean }

export interface AgentOptions {
  /** performance.now() time after which agents may start (e.g. once the face has formed) */
  readyAt: () => number;
  onStats?: (s: AgentStats) => void;
}

const COLORS = ['#c4b3ff', '#ffb35c', '#f4f4f6', '#8fd0ff', '#ff9ec4', '#9ff0c8'];
const PARENT_READY: State[] = ['hold', 'type', 'done'];

/** scroll ranges (in screen heights) where the stage moves between screens: the swarm gathers at the centre */
const TRANSITIONS: [number, number][] = [[0.55, 1.2], [2.35, 3.1], [3.45, 4.25], [6.95, 7.75], [9.95, 10.65]];
const inTransition = () => {
  const t = scrollY / innerHeight;
  return TRANSITIONS.some(([a, b]) => t > a && t < b);
};

const cursorSvg = (c: string) =>
  `<svg width="15" height="17" viewBox="0 0 16 18"><path d="M1 1 L15 9 L8.5 10.5 L5.5 17 Z" fill="${c}" stroke="#0b0b0e" stroke-width="1.3" stroke-linejoin="round"/></svg>`;

/** product of inline opacities up the tree (the scene engine fades layers via inline styles) */
function effectiveOpacity(el: HTMLElement) {
  let o = 1;
  for (let n: HTMLElement | null = el; n && n !== document.body; n = n.parentElement) {
    if (n.style.opacity !== '') o *= parseFloat(n.style.opacity);
  }
  return o;
}

function onScreen(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return false;
  if (r.bottom < 50 || r.top > innerHeight - 40 || r.right < 0 || r.left > innerWidth) return false;
  return effectiveOpacity(el) > 0.6;
}

function collectText(el: HTMLElement): TextSlot[] {
  const out: TextSlot[] = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n as Text;
    if (t.nodeValue && t.nodeValue.trim()) out.push({ node: t, full: t.nodeValue });
  }
  return out;
}

export function startAgents(opts: AgentOptions): () => void {
  if (prefersReducedMotion()) return () => {};

  const els = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];
  const jobs: Job[] = els.map((el) => ({
    el, mode: (el.dataset.reveal === 'box' ? 'box' : 'type') as Mode, state: 'wait', parent: null,
    agent: null, t: 0, dur: 0, seenAt: 0, texts: [], total: 0, box: null, tag: null, geo: null,
  }));
  const byEl = new Map(jobs.map((j) => [j.el, j]));
  for (const j of jobs) {
    const p = j.el.parentElement?.closest<HTMLElement>('[data-reveal]');
    j.parent = p ? byEl.get(p) ?? null : null;
    j.el.classList.add('rv-hide');
  }

  const layer = document.createElement('div');
  layer.className = 'agent-layer';
  document.body.appendChild(layer);

  const count = innerWidth < 820 ? 5 : 8;
  const agents: Agent[] = Array.from({ length: count }, (_, i) => {
    const el = document.createElement('div');
    el.className = 'agent';
    el.innerHTML = cursorSvg(COLORS[i % COLORS.length]);
    layer.appendChild(el);
    const x = innerWidth / 2 + (i - count / 2) * 30, y = innerHeight + 40; // rise in from the bottom on load
    return { el, id: i + 1, x, y, tx: x, ty: y, vx: (Math.random() - 0.5) * 2, vy: -2 - Math.random() * 2, rot: 0, job: null, idleAt: 0 };
  });

  const lockSize = (j: Job) => {
    j.el.style.minWidth = `${j.el.offsetWidth}px`;
    j.el.style.minHeight = `${j.el.offsetHeight}px`;
  };
  const writeText = (j: Job, chars: number) => {
    let left = chars;
    for (const s of j.texts) {
      const n = Math.min(s.full.length, left);
      s.node.nodeValue = s.full.slice(0, n);
      left -= n;
    }
  };

  function finish(j: Job, now: number, instant = false) {
    if (j.texts.length) writeText(j, Infinity);
    j.el.classList.remove('rv-hide');
    j.el.style.clipPath = '';
    j.el.style.minWidth = '';
    j.el.style.minHeight = '';
    if (instant) j.el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
    j.state = 'done';
    j.geo = null;
    if (j.box) {
      const box = j.box;
      box.classList.add('out');
      setTimeout(() => box.remove(), 400);
      j.box = null;
    }
    if (j.agent) { j.agent.job = null; j.agent.idleAt = now; j.agent = null; }
  }

  function startCrop(j: Job, now: number) {
    const r = j.el.getBoundingClientRect();
    j.state = 'crop';
    j.t = now;
    j.dur = clamp(450 + Math.sqrt(r.width * r.height) * 1.4, 650, 1400); // crop drawing speed
    const box = document.createElement('div');
    box.className = 'crop';
    box.innerHTML = `<b>agent-${String(j.agent!.id).padStart(2, '0')} · cropping</b><i></i>`;
    layer.appendChild(box);
    j.box = box;
    j.tag = box.querySelector('b');
    if (j.mode === 'type') {
      lockSize(j);
      j.texts = collectText(j.el);
      j.total = j.texts.reduce((n, s) => n + s.full.length, 0);
      writeText(j, 0);
    }
  }

  /** a child may start once its parent box is half drawn */
  const parentReady = (j: Job, now: number) => {
    const p = j.parent;
    return !p || PARENT_READY.includes(p.state) || (p.state === 'crop' && (now - p.t) / p.dur > 0.5);
  };

  let lastSchedule = 0, lastStart = 0;
  /** gap between cursors leaving the flock: staggered, but they don't wait for each other to finish */
  const GAP_MS = 300;
  /** Sends one more cursor to the next field, at most once per GAP_MS. All cursors can be busy at once. */
  function schedule(now: number) {
    if (inTransition() || now - lastStart < GAP_MS) return;
    for (const j of jobs) { // DOM order, so each screen opens top to bottom
      if (j.state !== 'wait') continue;
      if (!parentReady(j, now)) continue;
      if (!onScreen(j.el)) { j.seenAt = 0; continue; }
      if (!j.seenAt) j.seenAt = now;
      if (now - j.seenAt > 20000) { finish(j, now, true); continue; } // safety net
      const free = agents.filter((a) => !a.job);
      if (!free.length) return;
      const r = j.el.getBoundingClientRect();
      const a = free.reduce((best, c) => (Math.hypot(c.x - r.left, c.y - r.top) < Math.hypot(best.x - r.left, best.y - r.top) ? c : best));
      a.job = j;
      j.agent = a;
      j.state = 'fly';
      j.t = now;
      lastStart = now;
      return;
    }
  }

  function step(j: Job, now: number) {
    const a = j.agent;
    const r = j.el.getBoundingClientRect();
    if (j.state === 'fly' && a) {
      a.tx = r.left; a.ty = r.top;
      if (Math.hypot(a.x - r.left, a.y - r.top) < 10 || now - j.t > 1500) startCrop(j, now);
      return;
    }
    const box = j.box;
    if (!box) return;
    let pw = 1, ph = 1;
    if (j.state === 'crop') {
      const p = clamp((now - j.t) / j.dur);
      pw = ease(clamp(p * 1.5));          // a thin line across first…
      ph = ease(clamp((p - 0.2) / 0.8));  // …then it grows down
      j.el.style.clipPath = `inset(0 ${(1 - pw) * 100}% ${(1 - ph) * 100}% 0)`;
      if (a) { a.tx = r.left + r.width * pw; a.ty = r.top + Math.max(2, r.height * ph); }
      if (p >= 1) {
        j.el.style.clipPath = 'inset(0 0 0 0)';
        j.t = now;
        if (j.mode === 'type' && j.total) {
          j.state = 'type';
          j.dur = clamp(j.total * 18, 500, 2800); // text streaming speed
          box.classList.add('typing');
        } else { j.state = 'hold'; j.dur = 350; }
      }
    } else if (j.state === 'type') {
      const q = clamp((now - j.t) / j.dur);
      writeText(j, Math.ceil(j.total * q));
      if (j.tag) j.tag.textContent = `agent-${String(a?.id ?? 0).padStart(2, '0')} · receiving ${Math.round(q * 100)}%`;
      if (a) { a.tx = r.right - 8 + Math.sin(now / 90) * 3; a.ty = r.bottom - 6; }
      if (q >= 1) finish(j, now);
    } else if (j.state === 'hold') {
      if (now - j.t > j.dur) finish(j, now);
    }
    const w = r.width * pw, h = Math.max(2, r.height * ph);
    j.geo = { l: r.left, t: r.top, w, h };
    box.style.transform = `translate(${r.left - 3}px, ${r.top - 3}px)`;
    box.style.width = `${w + 6}px`;
    box.style.height = `${h + 6}px`;
  }

  /**
   * Idle cursors fly like a flock of birds (boids: separation, alignment, cohesion) around a
   * point that drifts across the whole screen. During screen transitions that point is the
   * centre and the flock swirls into a tight ball. Working cursors just ease to their target.
   */
  const TIP = -131; // the cursor svg points up-left; rotate so the tip leads the flight
  let ended = false;
  /** jobs whose element is actually laid out (phone-hidden widgets don't count) */
  const laidOut = (j: Job) => j.el.getClientRects().length > 0;
  function flock(now: number) {
    if (ended) { // all built: every cursor flies home into the status bar and disappears inside it
      const dots = document.querySelector('#agentbar .dots')?.getBoundingClientRect();
      for (const a of agents) {
        if (!dots) { a.el.style.opacity = '0'; continue; }
        const tx = dots.left + dots.width / 2, ty = dots.top + dots.height / 2;
        a.x += (tx - a.x) * 0.07; a.y += (ty - a.y) * 0.07;
        a.rot += (0 - a.rot) * 0.1;
        const d = Math.hypot(tx - a.x, ty - a.y);
        a.el.style.opacity = String(clamp(d / 140));
        a.el.style.transform = `translate(${a.x}px, ${a.y}px) rotate(${a.rot}deg) scale(${0.4 + 0.6 * clamp(d / 140)})`;
      }
      return;
    }
    const W = innerWidth, H = innerHeight, gather = inTransition();
    const gx = gather ? W / 2 : W / 2 + Math.sin(now / 4100) * W * 0.32 + Math.sin(now / 1700) * W * 0.06;
    const gy = gather ? H / 2 : H / 2 + Math.cos(now / 5300) * H * 0.3 + Math.sin(now / 2300) * H * 0.05;
    const idle = agents.filter((a) => !a.job);
    // every cursor helps: idle ones join a crew on an open box and ride along its edges
    const open = jobs.filter((j) => j.geo && (j.state === 'crop' || j.state === 'type' || j.state === 'hold'));
    const crew = new Map<Agent, { j: Job; k: number; m: number }>();
    if (open.length && !gather) {
      const counts = new Map<Job, number>();
      idle.forEach((_, i) => { const j = open[i % open.length]; counts.set(j, (counts.get(j) ?? 0) + 1); });
      const seen = new Map<Job, number>();
      idle.forEach((a, i) => {
        const j = open[i % open.length], k = seen.get(j) ?? 0;
        seen.set(j, k + 1);
        crew.set(a, { j, k, m: counts.get(j)! });
      });
    }
    for (const a of agents) {
      const c = crew.get(a);
      if (c) { // helper: spread along the bottom and right edges of the growing box
        const g = c.j.geo!, s = (c.k + 1) / (c.m + 1), wob = Math.sin(now / 160 + a.id * 1.3) * 3;
        const bottom = c.k % 2 === 0;
        const tx = bottom ? g.l + g.w * s : g.l + g.w + 8 + wob;
        const ty = bottom ? g.t + g.h + 7 + wob : g.t + g.h * s;
        const nx = a.x + (tx - a.x) * 0.12, ny = a.y + (ty - a.y) * 0.12;
        a.vx = nx - a.x; a.vy = ny - a.y; a.x = nx; a.y = ny;
        a.rot += (0 - a.rot) * 0.2;
        a.el.style.transform = `translate(${a.x}px, ${a.y}px) rotate(${a.rot}deg)`;
        continue;
      }
      if (a.job) { // working: ease towards the job, keep velocity so it flies off smoothly afterwards
        const k = a.job.state === 'fly' ? 0.1 : 0.25;
        const nx = a.x + (a.tx - a.x) * k, ny = a.y + (a.ty - a.y) * k;
        a.vx = nx - a.x; a.vy = ny - a.y; a.x = nx; a.y = ny;
        a.rot += (0 - a.rot) * 0.25;
      } else {
        let sx = 0, sy = 0, ax = 0, ay = 0, cx = 0, cy = 0, n = 0;
        const sepDist = gather ? 14 : 34, view = gather ? 60 : 110;
        for (const b of idle) {
          if (b === a || crew.has(b)) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d > view) continue;
          n++; ax += b.vx; ay += b.vy; cx += b.x; cy += b.y;
          if (d < sepDist && d > 0) { sx -= dx / d * (sepDist - d); sy -= dy / d * (sepDist - d); }
        }
        let fx = sx * 0.05, fy = sy * 0.05;
        if (n) {
          fx += (ax / n - a.vx) * 0.05 + (cx / n - a.x) * 0.004;
          fy += (ay / n - a.vy) * 0.05 + (cy / n - a.y) * 0.004;
        }
        const tx = gx - a.x, ty = gy - a.y, td = Math.hypot(tx, ty) || 1;
        const pull = gather ? 0.012 : 0.0016;
        fx += tx * pull; fy += ty * pull;
        if (gather && td < 90) { fx += -ty / td * 0.35; fy += tx / td * 0.35; } // swirl around the centre
        fx += Math.sin(now / 700 + a.id * 1.7) * 0.06; fy += Math.cos(now / 830 + a.id * 2.3) * 0.06; // wander
        const m = 50; // stay inside the window
        if (a.x < m) fx += (m - a.x) * 0.02; else if (a.x > W - m) fx -= (a.x - (W - m)) * 0.02;
        if (a.y < m + 40) fy += (m + 40 - a.y) * 0.02; else if (a.y > H - m) fy -= (a.y - (H - m)) * 0.02;
        a.vx += fx; a.vy += fy;
        const sp = Math.hypot(a.vx, a.vy), max = gather ? 5.5 : 3.4, min = gather ? 1.6 : 1.1;
        if (sp > max) { a.vx *= max / sp; a.vy *= max / sp; } else if (sp < min && sp > 0) { a.vx *= min / sp; a.vy *= min / sp; }
        a.x += a.vx; a.y += a.vy;
        const heading = (Math.atan2(a.vy, a.vx) * 180) / Math.PI - TIP;
        let d = ((heading - a.rot + 540) % 360) - 180;
        a.rot += d * 0.15;
      }
      a.el.style.transform = `translate(${a.x}px, ${a.y}px) rotate(${a.rot}deg)`;
    }
  }

  // ---- scroll hold: no scrolling down past a screen until its fields are open ----
  const root = document.documentElement;
  let holding = false, holdSince = 0, clearSince = 0, stuckUntil = 0, lastHoldCheck = 0, touchY = 0;
  function updateHold(now: number) {
    if (now - lastHoldCheck < 60) return;
    lastHoldCheck = now;
    const pending = !inTransition() && now > stuckUntil && jobs.some((j) =>
      j.state !== 'done' && (j.state !== 'wait' || parentReady(j, now)) && inEyeLine(j.el));
    if (pending) clearSince = 0; else if (!clearSince) clearSince = now;
    if (pending && !holding) { holding = true; holdSince = now; root.classList.add('scroll-hold'); }
    else if (!pending && holding && now - clearSince > 250) { holding = false; root.classList.remove('scroll-hold'); } // settle first: no flicker
    if (holding && now - holdSince > 15000) { holding = false; stuckUntil = now + 3000; root.classList.remove('scroll-hold'); } // never trap anyone
  }
  /**
   * Holds only for fields you can actually see well: scrolling content must have come up past
   * the middle of the screen (fields still low on the screen don't block, so you can bring them
   * up to eye level). Fixed first-screen and card items hold whenever they're showing.
   */
  const EYE_LINE = 0.55;
  const inEyeLine = (el: HTMLElement) =>
    onScreen(el) && (!el.closest('#track') || el.getBoundingClientRect().top < innerHeight * EYE_LINE);
  /*
   * While holding, the page is frozen with overflow:hidden (see .scroll-hold in global.css), so
   * scrollbar drags and auto-scroll simply stop instead of fighting a snap-back (that caused
   * stutter). Scrolling back up is still allowed: we move the page ourselves for up gestures.
   */
  const up = (dy: number) => { if (dy < 0) scrollBy(0, dy); };
  const onWheel = (e: WheelEvent) => { if (!holding) return; e.preventDefault(); up(e.deltaY); };
  const onTouchStart = (e: TouchEvent) => { touchY = e.touches[0]?.clientY ?? 0; };
  const onTouchMove = (e: TouchEvent) => {
    if (!holding) return;
    const y = e.touches[0]?.clientY ?? 0;
    e.preventDefault();
    up(touchY - y);
    touchY = y;
  };
  const onKey = (e: KeyboardEvent) => {
    if (!holding || (e.target as HTMLElement).isContentEditable) return;
    if (e.key === 'ArrowUp') up(-80);
    else if (e.key === 'PageUp') up(-innerHeight * 0.8);
  };
  addEventListener('wheel', onWheel, { passive: false });
  addEventListener('touchstart', onTouchStart, { passive: true });
  addEventListener('touchmove', onTouchMove, { passive: false });
  addEventListener('keydown', onKey);

  let raf = 0, lastStats = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (now >= opts.readyAt() && now - lastSchedule > 40) { schedule(now); lastSchedule = now; }
    for (const j of jobs) if (j.state !== 'wait' && j.state !== 'done') step(j, now);

    flock(now);

    updateHold(now);

    if (opts.onStats && now - lastStats > 250) {
      lastStats = now;
      const counted = jobs.filter(laidOut);
      if (!ended && counted.every((j) => j.state === 'done')) ended = true;
      opts.onStats({
        ended,
        active: jobs.some((j) => j.geo && j.state !== 'done') && !inTransition() ? agents.length : agents.filter((a) => a.job).length,
        agents: agents.length,
        done: counted.filter((j) => j.state === 'done').length, total: counted.length,
      });
    }
  };
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    removeEventListener('wheel', onWheel);
    removeEventListener('touchstart', onTouchStart);
    removeEventListener('touchmove', onTouchMove);
    removeEventListener('keydown', onKey);
    root.classList.remove('scroll-hold');
    for (const j of jobs) {
      if (j.texts.length) writeText(j, Infinity);
      j.el.classList.remove('rv-hide');
      j.el.style.clipPath = j.el.style.minWidth = j.el.style.minHeight = '';
    }
    layer.remove();
  };
}
