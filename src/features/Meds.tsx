import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { dayKey, fmtClock, fmtTime, type Notebook, type Who } from '../lib/model';
import { markSlot, slotsFor } from '../lib/schedule';
import type { View } from '../components/Workspace';

export function Meds({ notebook, who, save, busy, go }: {
  notebook: Notebook;
  who: Who;
  save: (n: Notebook, message: string) => Promise<boolean>;
  busy: boolean;
  go: (v: View) => void;
}) {
  const [editing, setEditing] = useState(!notebook.schedule.length);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [times, setTimes] = useState<string[]>(['08:00']);
  const [error, setError] = useState('');
  const slots = slotsFor(notebook, dayKey());
  const now = new Date();
  async function addMed() {
    const clean = [...new Set(times.filter(Boolean))].sort();
    if (!name.trim() || !amount.trim() || !clean.length) return setError('Add the medicine name, how much, and at least one time.');
    const med = { id: crypto.randomUUID(), name: name.trim(), amount: amount.trim(), times: clean };
    if (await save({ ...notebook, schedule: [...notebook.schedule, med] }, `${med.name} added to your schedule`)) {
      setName(''); setAmount(''); setTimes(['08:00']); setError('');
    }
  }
  return (
    <>
      <header className="page-heading">
        <h1>Medicine</h1>
        <p>Tap a dose when it’s taken. Nothing is marked as missed unless you say so.</p>
      </header>
      {slots.length > 0 && (
        <ol className="dose-list">
          {slots.map((s, i) => (
            <li key={i} className={s.status}>
              <time>{fmtClock(s.time)}</time>
              <span>
                <strong>{s.med.name}</strong>
                {s.med.amount}
                {s.entry && <em>{s.status === 'taken' ? `Taken ${fmtTime(s.entry.kind === 'night' ? '' : s.entry.t)}` : 'Skipped'}</em>}
              </span>
              {s.status === 'open' && s.at.getTime() - now.getTime() < 3600000 ? (
                <button className="tick" aria-label={`Took ${s.med.name} at ${fmtClock(s.time)}`} disabled={busy}
                  onClick={() => void save(markSlot(notebook, s, who, 'dose', now.getTime() - s.at.getTime() > 20 * 60000 ? s.at : now), `Taken: ${s.med.name}`)}>
                  <Check size={26} />
                </button>
              ) : s.status === 'taken' ? <Check size={26} className="done-tick" aria-label="Taken" /> : <span className="later">{s.status === 'skipped' ? '' : 'Later'}</span>}
            </li>
          ))}
        </ol>
      )}
      <button className="button secondary big" onClick={() => go('medication')}><Plus size={22} /> Took something not on the list</button>

      <details className="more" open={editing} onToggle={(e) => setEditing((e.target as HTMLDetailsElement).open)}>
        <summary>{notebook.schedule.length ? 'Change my medicine times' : 'Add my medicine times'}</summary>
        {notebook.schedule.map((m) => (
          <div className="sched-row" key={m.id}>
            <span><strong>{m.name}</strong>{m.amount} · {m.times.map(fmtClock).join(', ')}</span>
            <button className="text-button danger" disabled={busy} onClick={() => void save({ ...notebook, schedule: notebook.schedule.filter((x) => x.id !== m.id) }, `${m.name} removed from schedule`)}>Remove</button>
          </div>
        ))}
        <h2>Add a medicine</h2>
        <label className="field">Name<input value={name} maxLength={200} onChange={(e) => setName(e.target.value)} placeholder="As written on the label" /></label>
        <label className="field">How much each time<input value={amount} maxLength={100} onChange={(e) => setAmount(e.target.value)} placeholder="For example, 1 tablet" /></label>
        <fieldset className="times">
          <legend>Times each day</legend>
          {times.map((t, i) => (
            <div key={i} className="time-row">
              <input type="time" aria-label={`Time ${i + 1}`} value={t} onChange={(e) => setTimes(times.map((x, j) => (j === i ? e.target.value : x)))} />
              {times.length > 1 && <button type="button" className="icon-button" aria-label={`Remove time ${i + 1}`} onClick={() => setTimes(times.filter((_, j) => j !== i))}><X size={20} /></button>}
            </div>
          ))}
          <button type="button" className="text-button" onClick={() => setTimes([...times, ''])}>Add another time</button>
        </fieldset>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button primary big" disabled={busy} onClick={() => void addMed()}>Save medicine</button>
        <p className="field-hint">Copy what your doctor prescribed. Tendline never suggests doses or changes.</p>
      </details>
    </>
  );
}
