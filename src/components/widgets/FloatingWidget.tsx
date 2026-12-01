import type { ReactNode } from 'react';
import { useSceneRefs, type WidgetId } from '../../scene/sceneRefs';

interface Props {
  id: WidgetId;
  className?: string;
  /** renders as a link opening in a new tab */
  href?: string;
  onClick?: () => void;
  title?: string;
  children: ReactNode;
}

/**
 * Wrapper for widgets that float around the card. It registers itself with the scene
 * engine, which positions it (see WIDGET_LAYOUT) and fades it in and out on scroll.
 */
export function FloatingWidget({ id, className = '', href, onClick, title, children }: Props) {
  const refs = useSceneRefs();
  const setRef = (el: HTMLElement | null) => { refs.widgets[id] = el; };
  const props = { id: `w-${id}`, className: `w ${className}`.trim(), title, onClick };
  return href ? (
    <a ref={setRef} {...props} href={href} target="_blank" rel="noopener">{children}</a>
  ) : (
    <div ref={setRef} {...props}>{children}</div>
  );
}
