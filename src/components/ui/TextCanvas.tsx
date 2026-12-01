import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { drawText } from '../../lib/drawText';
import { prefersReducedMotion } from '../../lib/math';

interface Props {
  text: string;
  /** optional version for phones (under 600px wide), e.g. split over two lines with "\n" */
  mobileText?: string;
  id?: string;
  /** css width the text should fill, given the viewport width */
  width: (vw: number) => number;
  stops?: [number, string][];
  /** letters scramble in on first load */
  scramble?: boolean;
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*@';
const DEFAULT_STOPS: [number, string][] = [[0, '#f4f4f6'], [1, '#a3a3ab']];

/** Big headline drawn on a canvas so it fills the width exactly and can scramble in. */
export const TextCanvas = forwardRef<HTMLCanvasElement, Props>(function TextCanvas(
  { text, mobileText, id, width, stops = DEFAULT_STOPS, scramble = false },
  forwarded,
) {
  const ref = useRef<HTMLCanvasElement>(null);
  useImperativeHandle(forwarded, () => ref.current!, []);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const current = () => (mobileText && innerWidth < 600 ? mobileText : text);
    let shown = current(), scrambling = false, timer: ReturnType<typeof setTimeout> | undefined, alive = true;
    const draw = () => drawText(canvas, shown, width(innerWidth), stops);
    const onResize = () => { if (!scrambling) shown = current(); draw(); };
    draw();
    addEventListener('resize', onResize);

    document.fonts?.ready.then(() => {
      if (!alive) return;
      draw();
      if (!scramble || prefersReducedMotion()) return;
      const t0 = performance.now(), target = current();
      scrambling = true;
      const step = () => {
        const p = (performance.now() - t0) / 1300;
        shown = [...target]
          .map((ch, i) => (/[\s']/.test(ch) || p * target.length > i + 2 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join('');
        draw();
        if (p < 1.25) timer = setTimeout(step, 55);
        else { scrambling = false; shown = current(); draw(); }
      };
      step();
    });

    return () => {
      alive = false;
      clearTimeout(timer);
      removeEventListener('resize', onResize);
    };
  }, [text, mobileText, width, stops, scramble]);

  return <canvas ref={ref} id={id} data-reveal="box" aria-label={text.replace(/\n/g, ' ')} role="img" />;
});
