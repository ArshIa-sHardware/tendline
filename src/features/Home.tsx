import { useState } from 'react';
import { ArrowRight, CalendarDays, MessageCircle, Plus } from 'lucide-react';
import { dayKey, entryDay, fmtClock, fmtTime, parseKey, nameFor, type Notebook, type Who } from '../lib/model';
import type { View } from '../components/Workspace';
import { describe } from '../components/entryMeta';
import { PRIORITIES } from '../lib/catalogue';

export function Home({ notebook, who, go, save, busy }: {
  notebook: Notebook;
  who: Who;
  go: (v: View) => void;
  save: (n: Notebook, message: string) => Promise<boolean>;
  busy: boolean;
}) {
  const today = dayKey();
  const hour = new Date().getHours();
  const [editing, setEditing] = useState(false);
  const timeline = notebook.entries
    .flatMap((e) => (e.kind !== 'night' && entryDay(e) === today ? [e] : []))
    .sort((a, b) => a.t.localeCompare(b.t));
  const next = [...notebook.appointments]
    .filter((a) => a.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const short = (d: string) => parseKey(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const toggle = (p: string) =>
    void save(
      { ...notebook, priorities: notebook.priorities.includes(p) ? notebook.priorities.filter((x) => x !== p) : [...notebook.priorities, p] },
      'Updated what matters to you',
    );
  return (
    <>
      <header className="page-heading greeting">
        <h1>{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'},<br />{nameFor(notebook, who)}</h1>
        <p>{short(today)}</p>
      </header>
      <button className="button primary big" onClick={() => go('record')}><Plus size={26} /> Record a Moment</button>

      <h2>Your Day So Far</h2>
      {timeline.length ? (
        <ol className="timeline">
          {timeline.map((e) => {
            const { Icon, title, detail } = describe(e, notebook);
            return (
              <li key={e.id}>
                <time dateTime={e.t}>{fmtTime(e.t)}</time>
                <div className={e.kind === 'moment' && e.tone === 'good' ? 'item good' : 'item'}>
                  <Icon size={24} aria-hidden="true" />
                  <div><strong>{title}</strong><span>{detail}</span></div>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="muted">Nothing recorded yet today. That does not mean nothing happened.</p>
      )}
      <button className="button secondary center" onClick={() => go('notebook')}>View Full Timeline <ArrowRight size={20} /></button>

      <button className="visit-card" onClick={() => go('appointments')}>
        <CalendarDays size={28} aria-hidden="true" />
        <span>
          <strong>{next ? 'Next Neurology Visit' : 'Add your next visit'}</strong>
          {next && <span>{short(next.date)}{next.time && ` · ${fmtClock(next.time)}`}</span>}
        </span>
        <ArrowRight size={22} aria-hidden="true" />
      </button>
      <button className="button secondary big" onClick={() => go('talk')}><MessageCircle size={22} /> Talk to Tendline</button>

      <section className="matters">
        <h2>What matters to me</h2>
        {editing ? (
          <div className="pick-grid">
            {PRIORITIES.map((p) => (
              <label className="pick" key={p}>
                <input type="checkbox" disabled={busy} checked={notebook.priorities.includes(p)} onChange={() => toggle(p)} />
                <span>{p}</span>
              </label>
            ))}
          </div>
        ) : (
          <p>{notebook.priorities.join(' · ') || 'What are you hoping to keep doing?'}</p>
        )}
        <button className="text-button" onClick={() => setEditing((v) => !v)}>{editing ? 'Done' : 'Change'}</button>
      </section>
    </>
  );
}
