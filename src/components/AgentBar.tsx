import { useEffect, useState } from 'react';
import type { AgentStats } from '../scene/agents';

export const AGENT_STATS_EVENT = 'agents:stats';

const DOTS = ['#c4b3ff', '#ffb35c', '#f4f4f6', '#8fd0ff'];

/**
 * Bottom status pill: how many agents are working and how many fields are open.
 * When the whole page is built the cursors fly home into it and it minimizes to a small
 * "built" pill; clicking it shows the stats again.
 */
export function AgentBar() {
  const [s, setS] = useState<AgentStats>({ active: 0, agents: 8, done: 0, total: 1, ended: false });
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);

  useEffect(() => {
    const on = (e: Event) => setS((e as CustomEvent<AgentStats>).detail);
    addEventListener(AGENT_STATS_EVENT, on);
    return () => removeEventListener(AGENT_STATS_EVENT, on);
  }, []);

  useEffect(() => { // give the cursors time to fly in before the bar folds up
    if (!s.ended) return;
    const t = setTimeout(() => setMinimized(true), 1600);
    return () => clearTimeout(t);
  }, [s.ended]);

  const pct = Math.round((s.done / Math.max(1, s.total)) * 100);
  const status = s.ended ? 'Complete' : s.active ? 'Opening' : 'Standby';
  const small = minimized && !open;

  return (
    <button
      id="agentbar"
      className={small ? 'mini' : undefined}
      onClick={() => minimized && setOpen((o) => !o)}
      aria-label={small ? 'Page built by 8 agents. Show details' : 'Agent status'}
      title={minimized ? (open ? 'Minimize' : 'Show build details') : undefined}
    >
      <span className="dots">{DOTS.map((c) => <i key={c} style={{ background: c }} />)}</span>
      <span className="full">
        <span><b>{s.ended ? s.agents : s.active}</b>/{s.agents} agents</span>
        <span className="hide-sm"><b>{s.done}</b> / {s.total} fields</span>
        <span className="prog"><b style={{ width: `${pct}%` }} /></span>
        <span className={`st${s.active || s.ended ? '' : ' idle'}`}>{status}</span>
      </span>
      <span className="done-mark">✓ built</span>
    </button>
  );
}
