import { BedDouble, Footprints, Moon, Plus, Toilet, Utensils, CalendarDays } from 'lucide-react';
import { dayKey, entryDay, fmtClock, fmtTime, parseKey, nameFor, type Entry, type Notebook, type Who } from '../lib/model';
import type { View } from '../components/Workspace';
import { describe } from '../components/entryMeta';
import { NextDose } from '../components/NextDose';
import { tracks } from '../lib/schedule';
import { buildMoment, emptyDraft } from '../lib/moment';

const NOTICED: [string, string][] = [
  ['Confusion', 'Seemed confused'],
  ["Seeing or hearing things others don't", 'Saw or heard things'],
  ['Loss of interest', 'Quiet or withdrawn'],
  ['Anxiety', 'Anxious or upset'],
  ['Freezing', 'Froze'],
  ['Fall or near fall', 'Fell or nearly fell'],
  ['Daytime sleepiness', 'Dozed off'],
  ['Swallowing', 'Coughed or choked eating'],
];

export function Home({ notebook, who, go, save, busy }: {
  notebook: Notebook;
  who: Who;
  go: (v: View) => void;
  save: (n: Notebook, message: string) => Promise<boolean>;
  busy: boolean;
}) {
  const today = dayKey();
  const now = new Date();
  const hour = now.getHours();
  const pd = nameFor(notebook, 'pd');
  const timeline = notebook.entries
    .flatMap((e) => (e.kind !== 'night' && entryDay(e) === today ? [e] : []))
    .sort((a, b) => a.t.localeCompare(b.t));
  const slept = notebook.entries.some((e) => e.kind === 'night' && e.date === today && e.who === who);
  const next = [...notebook.appointments]
    .filter((a) => a.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
  const short = (d: string) => parseKey(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  const add = (entry: Entry, message: string) => void save({ ...notebook, entries: [...notebook.entries, entry] }, message);
  const quick = (kind: 'meal' | 'bm' | 'doze', message: string) =>
    add({ id: crypto.randomUUID(), kind, who, t: now.toISOString() }, message);
  const moment = (patch: Partial<ReturnType<typeof emptyDraft>>, message: string) =>
    add(buildMoment({ ...emptyDraft(), ...patch }, who, 'touch'), message);

  const sleepPrompt = tracks(notebook, 'sleep') && !slept && hour < 14 && (
    <button className="row-link sleep-prompt" onClick={() => go('sleep')}>
      <BedDouble size={26} aria-hidden="true" />
      <span><strong>{who === 'pd' ? 'How was last night?' : `How was ${pd}’s night, and yours?`}</strong>A minute while it’s fresh</span>
    </button>
  );
  return (
    <>
      <header className="page-heading greeting">
        <p>{short(today)}</p>
        <h1>{hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'}, {nameFor(notebook, who)}</h1>
      </header>

      {who === 'pd' ? (
        <>
          {tracks(notebook, 'meds') && <NextDose notebook={notebook} who={who} save={save} busy={busy} onSetup={() => go('meds')} />}
          {sleepPrompt}
          {tracks(notebook, 'meds') && (
            <section className="right-now" aria-label="Right now">
              <h2>Right now, my medicine feels</h2>
              <div className="onoff">
                {(['On', 'Off', 'Unsure'] as const).map((s) => (
                  <button key={s} className={`state state-${s}`} disabled={busy} onClick={() => moment({ medState: s }, `Noted: ${s === 'Unsure' ? 'not sure' : s}`)}>
                    {s === 'On' ? 'Working' : s === 'Off' ? 'Wearing off' : 'Not sure'}
                  </button>
                ))}
              </div>
            </section>
          )}
          <div className="taps" role="group" aria-label="One-tap notes">
            {tracks(notebook, 'meals') && <button disabled={busy} onClick={() => quick('meal', 'Meal noted')}><Utensils size={26} aria-hidden="true" />Ate a meal</button>}
            {tracks(notebook, 'bowel') && <button disabled={busy} onClick={() => quick('bm', 'Bowel movement noted')}><Toilet size={26} aria-hidden="true" />Bowel movement</button>}
            <button disabled={busy} onClick={() => quick('doze', 'Dozing noted')}><Moon size={26} aria-hidden="true" />Dozed off</button>
            <button disabled={busy} onClick={() => moment({ experiences: ['Fall or near fall'], tone: 'hard' }, 'Fall noted. Add details in History if you like')}><Footprints size={26} aria-hidden="true" />Fell or nearly</button>
          </div>
          <button className="button secondary big" onClick={() => go('record')}><Plus size={24} /> Something else</button>
        </>
      ) : (
        <>
          {sleepPrompt}
          <section aria-label="What you noticed">
            <h2>What did you notice about {pd}?</h2>
            <p className="muted">One tap saves it as your observation, not {pd}’s.</p>
            <div className="noticed">
              {NOTICED.map(([item, label]) => (
                <button key={item} disabled={busy} onClick={() => moment({ experiences: [item], tone: 'hard' }, `Saved: ${label.toLowerCase()}`)}>{label}</button>
              ))}
            </div>
          </section>
          <button className="button secondary big" onClick={() => go('record')}><Plus size={24} /> Something else</button>
          {tracks(notebook, 'meds') && <NextDose notebook={notebook} who={who} save={save} busy={busy} onSetup={() => go('meds')} />}
        </>
      )}

      <h2 className="today-head">Today</h2>
      {timeline.length ? (
        <ol className="tendline" aria-label="Today so far">
          {timeline.map((e) => {
            const { title, detail } = describe(e, notebook);
            return (
              <li key={e.id} className={e.kind === 'moment' && e.tone === 'good' ? 'good' : e.who === 'cp' ? 'partner' : undefined}>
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
