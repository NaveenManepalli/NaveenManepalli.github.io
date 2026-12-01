import { experienceSummary, profile, typingDemo } from '../../data/profile';
import { useTypingDemo } from '../../hooks/useTypingDemo';
import { goTo } from '../../lib/scroll';
import { ExtLink, Kbd } from '../ui/Bits';
import { FloatingWidget } from './FloatingWidget';

/** Years since a start month, rounded down to the nearest half year, e.g. "3.5+". */
function yearsSince(year: number, month: number) {
  const now = new Date();
  const months = (now.getFullYear() - year) * 12 + (now.getMonth() - (month - 1));
  return `${Math.floor(months / 6) / 2}+`;
}

export function ProfileTile() {
  return (
    <FloatingWidget id="profile" className="tile" reveal="box">
      <div className="img" style={{ backgroundImage: `url(${profile.photo.thumb})` }} />
      <div className="lbl stacked">{profile.name}<b>{profile.title}</b></div>
    </FloatingWidget>
  );
}

export function ClientsTile() {
  return (
    <FloatingWidget id="clients" className="tile" reveal="box">
      <div className="img" />
      <div className="lbl">Clients<b>2</b></div>
    </FloatingWidget>
  );
}

export function ResumePill() {
  return (
    <FloatingWidget id="resume" className="pill" href={profile.links.resume}>
      Download résumé <span>↓</span>
    </FloatingWidget>
  );
}

export function ShortcutBar() {
  return (
    <FloatingWidget id="keys">
      <ExtLink href={profile.links.resume}>Résumé <Kbd>R</Kbd></ExtLink>
      <ExtLink href={profile.links.github}>GitHub <Kbd>G</Kbd></ExtLink>
      <ExtLink href={profile.links.linkedin}>LinkedIn <Kbd>L</Kbd></ExtLink>
    </FloatingWidget>
  );
}

const MINI_BARS = [30, 62, 100, 59, 100];

export function EndpointsMini() {
  return (
    <FloatingWidget id="chart" className="mini" reveal="box">
      <div className="hd">Endpoints shipped<b>770+</b></div>
      <div className="bars">
        {MINI_BARS.map((h, i) => (
          <i key={i} className={i === MINI_BARS.length - 1 ? 'now' : undefined} style={{ height: `${h}%` }} />
        ))}
      </div>
    </FloatingWidget>
  );
}

export function StatusToast({ text, flash }: { text: string; flash: number }) {
  return (
    <FloatingWidget id="toast" className="pill" reveal="box">
      <span className="ok">✓</span>
      <span key={flash} className={flash ? 'flash' : undefined}>{text}</span>
    </FloatingWidget>
  );
}

export function Composer({ typed }: { typed: string }) {
  return (
    <FloatingWidget id="composer" reveal="box">
      <div className="typed">{typed}</div>
      <div className="row">
        <span>+</span><span>Java</span><span>React</span><span>AI</span>
        <span className="sp" /><span className="send">↑</span>
      </div>
    </FloatingWidget>
  );
}

export function ExperienceSummary() {
  const { year, month } = experienceSummary.overallSince;
  return (
    <FloatingWidget id="experience" title="See full experience" onClick={() => goTo('experience')}>
      <div className="hd">Experience<span>View all →</span></div>
      <div className="xs">
        <div>
          <b>{yearsSince(year, month)}</b><small>yrs</small>
          <p>Overall</p><em>incl. internships · since {year}</em>
        </div>
        <div className="now">
          <b>{experienceSummary.professional}</b><small>yrs</small>
          <p>Professional</p><em>Agentio.ai + freelance</em>
        </div>
      </div>
    </FloatingWidget>
  );
}

/** All widgets that float around the card in the second scene. */
export function CardWidgets() {
  const { typed, toast, flash } = useTypingDemo(typingDemo);
  return (
    <>
      <ProfileTile />
      <ClientsTile />
      <ResumePill />
      <ShortcutBar />
      <EndpointsMini />
      <StatusToast text={toast} flash={flash} />
      <Composer typed={typed} />
      <ExperienceSummary />
    </>
  );
}
