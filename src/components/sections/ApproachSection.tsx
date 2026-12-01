import { approach, recognition, stack, testSuite } from '../../data/profile';
import { Kbd, Timeline } from '../ui/Bits';
import { Panel, PanelHeader } from '../ui/Panel';

function ApproachIntro() {
  return (
    <Panel card={false} className="big">
      <h2>{approach.title}<br /><span>{approach.muted}</span></h2>
      <p>{approach.body}</p>
      <div className="kpills">
        {approach.pills.map(([label, key]) => <span key={label}>{label} <Kbd>{key}</Kbd></span>)}
      </div>
    </Panel>
  );
}

function TestSuitePanel() {
  const max = Math.max(...testSuite.rows.map((r) => r.value));
  return (
    <Panel>
      <PanelHeader title="Polyphus test suite" tag={testSuite.total} />
      <div className="hbars">
        {testSuite.rows.map((r) => (
          <div key={r.label} className={`r${r.highlight ? ' now' : ''}`}>
            <span>{r.label}</span>
            <i style={{ width: `${(r.value / max) * 100}%` }} />
            <b>{r.value.toLocaleString('en-US')}</b>
          </div>
        ))}
      </div>
      <div className="split-row">
        <div className="bignum">{testSuite.p95}<small>ms p95</small></div>
        <div className="foot" style={{ margin: 0, textAlign: 'right' }}>{testSuite.note[0]}<br />{testSuite.note[1]}</div>
      </div>
    </Panel>
  );
}

function StackPanel() {
  return (
    <Panel id="stack">
      <PanelHeader title="Stack" tag="Daily drivers" />
      {stack.map((g, i) => (
        <div key={g.group}>
          <div className="foot" style={i === 0 ? { margin: 0 } : undefined}>{g.group}</div>
          <div className="stack">{g.items.map((it) => <span key={it}>{it}</span>)}</div>
        </div>
      ))}
    </Panel>
  );
}

function RecognitionPanel() {
  return (
    <Panel>
      <PanelHeader title="Recognition" tag={recognition.tag} />
      <Timeline items={recognition.items} />
    </Panel>
  );
}

/** Left-hand column while the face sits on the right. */
export function ApproachSection() {
  return (
    <section className="col" id="approach">
      <ApproachIntro />
      <TestSuitePanel />
      <StackPanel />
      <RecognitionPanel />
    </section>
  );
}
