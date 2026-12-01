import type { ReactNode } from 'react';

/** Small keyboard-key badge, e.g. <Kbd>R</Kbd>. */
export const Kbd = ({ children }: { children: ReactNode }) => <span className="k">{children}</span>;

/** Rounded label with a pulsing filament dot. */
export const Chip = ({ children }: { children: ReactNode }) => (
  <span className="chip" data-reveal="type">
    <span className="dot" />
    {children}
  </span>
);

/** External link that opens in a new tab. */
export const ExtLink = ({ href, className, children }: { href: string; className?: string; children: ReactNode }) => (
  <a href={href} className={className} target="_blank" rel="noopener">
    {children}
  </a>
);

/** Vertical timeline list (experience, awards). */
export function Timeline({ items }: { items: { title: string; meta: string; note?: string; current?: boolean }[] }) {
  return (
    <ul className="tl">
      {items.map((it) => (
        <li key={it.title} className={it.current ? 'now' : undefined} data-reveal="type">
          <div>
            <b>{it.title}</b>
            <span>{it.meta}</span>
            {it.note && <p>{it.note}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
