const FONT = '"Inter Tight", Inter, Helvetica, Arial, sans-serif';

/** Draws `text` into a canvas, sized to fill `targetCssWidth`, with a vertical gradient. */
export function drawText(canvas: HTMLCanvasElement, text: string, targetCssWidth: number, stops: [number, string][]) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = Math.max(60, Math.round(targetCssWidth * dpr));
  const probe = document.createElement('canvas').getContext('2d')!;
  probe.font = `500 100px ${FONT}`;
  const fs = Math.floor((100 * w * 0.985) / probe.measureText(text).width);
  const h = Math.ceil(fs * 0.86);
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext('2d')!;
  c.clearRect(0, 0, w, h);
  c.font = `500 ${fs}px ${FONT}`;
  const g = c.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  c.fillStyle = g;
  c.fillText(text, (w - c.measureText(text).width) / 2, h * 0.86);
}
