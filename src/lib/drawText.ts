const FONT = '"Inter Tight", Inter, Helvetica, Arial, sans-serif';

/**
 * Draws `text` into a canvas, sized so the longest line fills `targetCssWidth`, with a
 * vertical gradient. Use "\n" for multiple lines (each line is centred).
 */
export function drawText(canvas: HTMLCanvasElement, text: string, targetCssWidth: number, stops: [number, string][]) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.max(60, Math.round(targetCssWidth * dpr));
  const lines = text.split('\n');
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = `500 100px ${FONT}`;
  const widest = Math.max(...lines.map((l) => probe.measureText(l).width));
  const fs = Math.floor((100 * w * 0.985) / widest);
  const lineH = fs * 0.92;
  const h = Math.ceil(lineH * (lines.length - 1) + fs * 0.86);
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d')!;
  c.clearRect(0, 0, w, h);
  c.font = `500 ${fs}px ${FONT}`;
  const g = c.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  c.fillStyle = g;
  lines.forEach((line, i) => c.fillText(line, (w - c.measureText(line).width) / 2, i * lineH + fs * 0.86));
}
