import { useEffect, useState, type MouseEvent } from 'react';
import { experience, mailto, profile, projects, shippedChart, type Project } from '../../data/profile';
import { RichText } from '../../lib/richText';
import { goTo, type SectionId } from '../../lib/scroll';
import { ExtLink, Kbd, Timeline } from '../ui/Bits';
import { Panel, PanelHeader } from '../ui/Panel';
import { SectionLabel } from '../ui/SectionLabel';

const TABS: [string, SectionId][] = [['Projects', 'work'], ['Experience', 'experience'], ['Stack', 'stack'], ['Contact', 'contact']];

function Tabs() {
  const jump = (id: SectionId) => (e: MouseEvent) => { e.preventDefault(); goTo(id); };
  return (
    <Panel card={false} className="tabs" reveal="type">
      {TABS.map(([label, id]) => <a key={label} href={`#${id}`} onClick={jump(id)}>{label}</a>)}
    </Panel>
  );
}

type Metric = keyof typeof shippedChart.metrics;

/** Bar chart of endpoints / tests per project, with a toggle. */
export function ShippedChart() {
  const [metric, setMetric] = useState<Metric>('endpoints');
  const [grown, setGrown] = useState(false);
  const m = shippedChart.metrics[metric];
  const max = Math.max(...m.values);
  const last = m.values.length - 1;

  useEffect(() => { // replay the grow-in animation when the metric changes
    setGrown(false);
    let inner = 0;
    const outer = requestAnimationFrame(() => { inner = requestAnimationFrame(() => setGrown(true)); });
    return () => { cancelAnimationFrame(outer); cancelAnimationFrame(inner); };
  }, [metric]);

  return (
    <Panel>
      <div className="ph">
        Shipped
        <div className="seg">
          {(Object.keys(shippedChart.metrics) as Metric[]).map((key) => (
            <button key={key} className={key === metric ? 'on' : undefined} onClick={() => setMetric(key)}>
              {shippedChart.metrics[key].label}
            </button>
          ))}
        </div>
      </div>
      <div className="chart">
        {m.values.map((v, i) => (
          <div key={i} className={`b${i === last ? ' now' : ''}`}>
            <i style={{ height: grown ? `${(v / max) * 86}%` : 0 }}><em>{m.shown[i]}</em></i>
          </div>
        ))}
      </div>
      <div className="xl">
        {shippedChart.names.map((n, i) => <span key={n}>{i === last ? `NOW · ${n}` : n}</span>)}
      </div>
      <div className="foot">{m.foot}</div>
    </Panel>
  );
}

export function WhereIWork() {
  return (
    <Panel>
      <PanelHeader title="Where I work" tag="Remote-first · Onsite" />
      <div className="meter split" />
      <div className="legend" data-reveal="type">
        <span>Remote-first</span>
        <span className="lime">Open to onsite &amp; relocation</span>
        <span className="off">{profile.location} · overlaps US/EU</span>
      </div>
      <div className="btns" data-reveal="type">
        <ExtLink href={profile.links.resume}>Résumé <Kbd>R</Kbd></ExtLink>
        <a href={mailto()}>Email <Kbd>E</Kbd></a>
      </div>
    </Panel>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Panel as="article" className="proj">
      <PanelHeader title={project.name} tag={project.tag} />
      <p className="who" data-reveal="type">{project.who}</p>
      <p data-reveal="type"><RichText text={project.body} /></p>
      <div className="stats" data-reveal="type">
        {project.stats.map((s) => (
          <div key={s.label} className={s.highlight ? 'now' : undefined}>
            <b>{s.value}</b><span>{s.label}</span>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function ExperiencePanel() {
  return (
    <Panel id="experience">
      <PanelHeader title="Experience" tag="2023 → now" />
      <Timeline items={experience.map((j) => ({ title: j.role, meta: j.meta, note: j.note, current: j.current }))} />
    </Panel>
  );
}

/** Right-hand column while the face sits on the left. */
export function WorkSection() {
  return (
    <section className="col" id="work">
      <SectionLabel n={2} name="WORK" />
      <Tabs />
      <ShippedChart />
      <WhereIWork />
      {projects.map((p) => <ProjectCard key={p.name} project={p} />)}
      <ExperiencePanel />
    </section>
  );
}
