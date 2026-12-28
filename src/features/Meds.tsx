import { useState } from 'react';
import { Pill, Plus } from 'lucide-react';
import { dayKey, entryDay, fmtTime, type Notebook, type Who } from '../lib/model';
import { buildMoment, emptyDraft } from '../lib/moment';
import type { View } from '../components/Workspace';

const STATES = ['On', 'Mixed', 'Off', 'Unsure'] as const;
export function Meds({ notebook, who, save, busy, go }: {
  notebook: Notebook;
  who: Who;
  save: (n: Notebook, message: string) => Promise<boolean>;
  busy: boolean;
  go: (v: View) => void;
}) {
  const [note, setNote] = useState('');
  const today = notebook.entries
    .flatMap((e) => (e.kind !== 'night' && entryDay(e) === dayKey() ? [e] : []))
    .sort((a, b) => a.t.localeCompare(b.t));
  const feelings = today.flatMap((e) => (e.kind === 'moment' && e.medState ? [e] : []));
  const doses = today.flatMap((e) => (e.kind === 'dose' ? [e] : []));
  async function feel(medState: (typeof STATES)[number]) {
    const entry = buildMoment({ ...emptyDraft(), medState, words: note }, who, 'touch');
    // A state with no symptom is still a real observation.
    if (await save({ ...notebook, entries: [...notebook.entries, entry] }, `Saved: feeling ${medState}`)) setNote('');
  }
  return (
    <>
      <header className="page-heading">
        <h1>Medication &amp; Movement</h1>
        <p>Only what you tell us. Nothing is guessed from dose times.</p>
      </header>
      <fieldset className="picker">
        <legend>How does movement feel right now?</legend>
        <label className="field">Short note (optional)<input value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} /></label>
        <div className="states">
          {STATES.map((s) => (
            <button key={s} type="button" className={`state state-${s}`} disabled={busy} onClick={() => void feel(s)}>{s}</button>
          ))}
        </div>
        <p className="field-hint">On: medicine is working well. Off: symptoms are back.</p>
      </fieldset>
      <h2>Today, as reported</h2>
      {feelings.length ? (
        <ul className="state-line">
          {feelings.map((e) => (
            <li key={e.id} className={`state-${e.medState}`}><strong>{e.medState}</strong><span>{fmtTime(e.t)}</span></li>
          ))}
        </ul>
      ) : (
        <p className="muted">No On or Off reports yet today.</p>
      )}
      <h2>Today’s Medications</h2>
      {doses.map((e) => (
        <div className="dose-row" key={e.id}>
          <time>{fmtTime(e.t)}</time>
          <Pill size={22} aria-hidden="true" />
          <span><strong>{e.medication?.name ?? 'Medicine not specified'}</strong><span>{e.medication?.amount}</span></span>
        </div>
      ))}
      {!doses.length && <p className="muted">No doses recorded today. That does not mean a dose was missed.</p>}
      <button className="button primary big" onClick={() => go('medication')}><Plus size={22} /> Record a dose</button>
    </>
  );
}
