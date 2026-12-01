import type { MouseEvent } from 'react';
import { mailto, profile } from '../data/profile';
import { useClock } from '../hooks/useClock';
import { goTo, type SectionId } from '../lib/scroll';
import { ExtLink } from './ui/Bits';

const LINKS: [string, SectionId][] = [
  ['Work', 'work'],
  ['Approach', 'approach'],
  ['Experience', 'experience'],
  ['Contact', 'contact'],
];

const jump = (id: SectionId) => (e: MouseEvent) => {
  e.preventDefault();
  goTo(id);
};

/** Floating pill nav: live clock, availability, section links and CTAs. */
export function Nav() {
  const time = useClock();
  return (
    <nav aria-label="Main">
      <a className="ico" href="#top" title="Back to top" onClick={jump('top')}>
        <i>{Array.from({ length: 9 }, (_, i) => <b key={i} />)}</i>
      </a>
      <span className="clock">{time}</span>
      <span className="status"><span className="dot" />{profile.firstName} is open to work</span>
      <span className="links">
        {LINKS.map(([label, id]) => (
          <a key={id} href={`#${id}`} onClick={jump(id)}>{label}</a>
        ))}
      </span>
      <ExtLink className="btn ghost" href={profile.links.resume}>Résumé</ExtLink>
      <a className="btn cta" href={mailto("Let's talk")}>Hire me</a>
    </nav>
  );
}
