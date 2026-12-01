import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../lib/math';

/**
 * Types each prompt out character by character, then shows its result as a toast.
 * `flash` changes every time a new toast lands (use it as a React key to replay a CSS animation).
 */
export function useTypingDemo(script: [string, string][]) {
  const [typed, setTyped] = useState('');
  const [toast, setToast] = useState('Done. Q-Scan 2.0 is live in production.');
  const [flash, setFlash] = useState(0);

  useEffect(() => {
    const fast = prefersReducedMotion();
    let timer: ReturnType<typeof setTimeout>;
    let idx = 0, n = 0;
    const step = () => {
      const [prompt, result] = script[idx];
      setTyped(prompt.slice(0, n++));
      if (n <= prompt.length) {
        timer = setTimeout(step, fast ? 0 : 38 + Math.random() * 40);
      } else {
        timer = setTimeout(() => {
          setToast(result);
          setFlash((f) => f + 1);
          idx = (idx + 1) % script.length;
          n = 0;
          timer = setTimeout(step, 1700);
        }, 500);
      }
    };
    step();
    return () => clearTimeout(timer);
  }, [script]);

  return { typed, toast, flash };
}
