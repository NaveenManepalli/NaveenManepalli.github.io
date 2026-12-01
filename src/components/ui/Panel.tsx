import type { ReactNode } from 'react';
import { useReveal } from '../../hooks/useReveal';

interface PanelProps {
  as?: 'div' | 'article';
  className?: string;
  id?: string;
  /** set false for a plain block without the dark glass card */
  card?: boolean;
  children: ReactNode;
}

/** Dark glass card that slides in when it scrolls into view. */
export function Panel({ as: Tag = 'div', className = '', id, card = true, children }: PanelProps) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  const cls = [card && 'panel', className, 'reveal', visible && 'in'].filter(Boolean).join(' ');
  return (
    <Tag ref={ref} id={id} className={cls}>
      {children}
    </Tag>
  );
}

/** Panel title row with an optional right-hand tag or control. */
export function PanelHeader({ title, tag, children }: { title: ReactNode; tag?: string; children?: ReactNode }) {
  return (
    <div className="ph">
      {title}
      {tag && <span className="tag">{tag}</span>}
      {children}
    </div>
  );
}
