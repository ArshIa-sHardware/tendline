import { useState } from 'react';
import { Search } from 'lucide-react';
import { addDays, dayKey, entryDay, fmtDate, fmtTime, nameFor, parseKey, summarize, type Entry, type Notebook } from '../lib/model';
import { describe, topics } from '../components/entryMeta';
import { EntrySummary } from '../components/EntrySummary';

const FILTERS = ['All', 'Movement', 'Medication', 'Sleep', 'Mood', 'Care partner'] as const;
export function History({ notebook, save, busy }: {
  notebook: Notebook;
  save: (n: Notebook, message: string) => Promise<boolean>;
  busy: boolean;
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const [search, setSearch] = useState('');
  const [date, setDate] = useState('');
  const [limit, setLimit] = useState(3);
  const [symptom, setSymptom] = useState('Freezing');
  const q = search.trim().toLowerCase();
  const visible = notebook.entries.filter(
    (e) =>
      (filter === 'All' || (filter === 'Care partner' ? e.who === 'cp' : topics(e).includes(filter))) &&
      (!date || entryDay(e) === date) &&
      (!q || `${summarize(e)} ${nameFor(notebook, e.who)} ${fmtDate(entryDay(e))}`.toLowerCase().includes(q)),
  );
  const days = [...new Set(visible.map(entryDay))].sort().reverse();
  const week = Array.from({ length: 7 }, (_, i) => dayKey(addDays(new Date(), i - 6)));
  const has = (e: Entry) =>
    (e.kind === 'moment' && e.experiences.includes(symptom)) ||
    (symptom === 'Freezing' && e.kind === 'check' && e.data.moving === 'Froze');
  const recorded = [...new Set(['Freezing', ...notebook.entries.flatMap((e) => (e.kind === 'moment' ? e.experiences : []))])];
  const counts = week.map((d) => notebook.entries.filter((e) => entryDay(e) === d && has(e)).length);
  const max = Math.max(1, ...counts);
  async function remove(e: Entry) {
    if (await save({ ...notebook, entries: notebook.entries.filter((x) => x.id !== e.id) }, 'Entry deleted. You can undo this below')) return;
  }
  return (
    <>
      <header className="page-heading"><h1>My History</h1></header>
      <div className="chips" role="group" aria-label="Filter history">
        {FILTERS.map((f) => (
          <button key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <label className="find"><span><Search size={18} aria-hidden="true" /> Search</span>
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Symptom, medicine or name" />
      </label>
      <details className="more">
        <summary>Pick a day</summary>
        <label className="field">Day<input type="date" value={date} max={dayKey()} onChange={(e) => setDate(e.target.value)} /></label>
        {date && <button className="text-button" onClick={() => setDate('')}>Show all days</button>}
      </details>
      <details className="more">
        <summary>Trends from your records</summary>
        <label className="field">Show<select value={symptom} onChange={(e) => setSymptom(e.target.value)}>{recorded.map((r) => <option key={r}>{r}</option>)}</select></label>
        <p className="field-hint">Times recorded each day. A zero means none recorded, not none happened. Tap a day to see the records.</p>
        <div className="bars">
          {week.map((d, i) => (
            <button key={d} onClick={() => { setDate(d); setFilter('All'); setSearch(''); }} aria-label={`${fmtDate(d)}: ${counts[i]} records`}>
              <span>{counts[i]}</span>
              <i style={{ height: `${(counts[i] / max) * 80}px` }} />
              {parseKey(d).toLocaleDateString('en-US', { weekday: 'short' })}
            </button>
          ))}
        </div>
      </details>
      {!days.length && <p className="muted">No matching records.</p>}
      {days.slice(0, limit).map((day) => (
        <section key={day}>
          <h2>{parseKey(day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</h2>
          <ol className="timeline history">
            {visible
              .filter((e) => entryDay(e) === day)
              .sort((a, b) => ('t' in a ? a.t : '').localeCompare('t' in b ? b.t : ''))
              .map((e) => {
                const { Icon, title, detail } = describe(e, notebook);
                return (
                  <li key={e.id}>
                    <details className="item">
                      <summary>
                        <Icon size={24} aria-hidden="true" />
                        <span><strong>{title}</strong><span>{detail}</span></span>
                        <time>{'t' in e ? fmtTime(e.t) : 'Night'}</time>
                      </summary>
                      <EntrySummary entry={e} />
                      <p className="by">Added by {nameFor(notebook, e.who)}{e.kind === 'moment' && ` · ${e.source} · saved ${fmtTime(e.recordedAt)}`}</p>
                      <button className="text-button danger" disabled={busy} onClick={() => void remove(e)}>Delete this entry</button>
                    </details>
                  </li>
                );
              })}
          </ol>
        </section>
      ))}
      {days.length > limit && <button className="button secondary big" onClick={() => setLimit((l) => l + 7)}>Show older days</button>}
    </>
  );
}
