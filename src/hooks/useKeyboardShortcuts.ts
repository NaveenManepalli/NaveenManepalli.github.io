import { useEffect } from 'react';

/** Single-key shortcuts (e.g. R → résumé). Ignored while typing or with modifier keys. */
export function useKeyboardShortcuts(map: Record<string, string>) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (/input|textarea|select/i.test(target.tagName) || target.isContentEditable) return;
      const url = map[e.key.toLowerCase()];
      if (!url) return;
      if (url.startsWith('mailto:')) location.href = url;
      else open(url, '_blank', 'noopener');
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [map]);
}
