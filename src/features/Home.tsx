import { CalendarDays, Plus } from 'lucide-react';
import { dayKey, entryDay, fmtClock, fmtTime, parseKey, nameFor, type Notebook, type Who } from '../lib/model';
import type { View } from '../components/Workspace';
import { describe } from '../components/entryMeta';

export function Home({ notebook, who, go }: {
  notebook: Notebook;
  who: Who;
  go: (v: View) => void;
}) {
  const today = dayKey();
  const hour = new Date().getHours();
  const timeline = notebook.entries
    .flatMap((e) => (e.kind !== 'night' && entryDay(e) === today ? [e] : []))
    .sort((a, b) => a.t.localeCompare(b.t));
  const next = [...notebook.appointments]
    .filter((a) => a.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const short = (d: string) => parseKey(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return (
    <>
      <header className="page-heading greeting">
        <p>{short(today)}</p>
        <h1>{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}, {nameFor(notebook, who)}</h1>
      </header>
      <button className="button primary big" onClick={() => go('record')}><Plus size={26} /> Add how you feel</button>
      {timeline.length ? (
        <ol className="tendline" aria-label="Today so far">
          {timeline.map((e) => {
            const { title, detail } = describe(e, notebook);
            return (
              <li key={e.id} className={e.kind === 'moment' && e.tone === 'good' ? 'good' : undefined}>
                <time dateTime={e.t}>{fmtTime(e.t)}</time>
                <strong>{title}</strong>
                {detail && <span>{detail}</span>}
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="muted">Nothing noted yet today.</p>
      )}
      {next && (
        <button className="row-link" onClick={() => go('visit')}>
          <CalendarDays size={24} aria-hidden="true" />
          <span><strong>Neurology visit</strong>{short(next.date)}{next.time && ` at ${fmtClock(next.time)}`}</span>
        </button>
      )}
    </>
  );
}
