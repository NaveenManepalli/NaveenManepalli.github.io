import type { ReactNode } from 'react';

interface PanelProps {
  as?: 'div' | 'article';
  className?: string;
  id?: string;
  /** set false for a plain block without the dark glass card */
  card?: boolean;
  /**
   * how an agent opens it: 'box' crops the panel open (its children are opened separately),
   * 'type' crops and streams the text, false leaves it to its children
   */
  reveal?: 'box' | 'type' | false;
  children: ReactNode;
}

/** Dark glass card. Agents crop it open when it scrolls into view. */
export function Panel({ as: Tag = 'div', className = '', id, card = true, reveal = 'box', children }: PanelProps) {
  const cls = [card && 'panel', className].filter(Boolean).join(' ');
  return (
    <Tag id={id} className={cls} data-reveal={reveal || undefined}>
      {children}
    </Tag>
  );
}

/** Panel title row with an optional right-hand tag or control. */
export function PanelHeader({ title, tag, children }: { title: ReactNode; tag?: string; children?: ReactNode }) {
  return (
    <div className="ph" data-reveal="type">
      {title}
      {tag && <span className="tag">{tag}</span>}
      {children}
    </div>
  );
}
