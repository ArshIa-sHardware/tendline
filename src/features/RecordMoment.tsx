import { useState } from 'react';
import { ArrowLeft, Apple, BedDouble, Mic, PersonStanding, Pill, Smile } from 'lucide-react';
import { buildMoment, emptyDraft, type MomentDraft } from '../lib/moment';
import { dayKey, nameFor, type Notebook, type Who } from '../lib/model';
import type { View } from '../components/Workspace';
import { ExperiencePicker } from './ExperiencePicker';

const CATEGORIES = [
  { id: 'movement', title: 'Movement', hint: 'Tremor, stiffness, slowness, freezing, balance', Icon: PersonStanding, groups: ['Movement', 'Daily tasks'] },
  { id: 'medication', title: 'Medication', hint: 'Dose, timing, and effect', Icon: Pill, groups: [] },
  { id: 'sleep', title: 'Sleep & Energy', hint: 'Rest, fatigue, daytime sleepiness', Icon: BedDouble, groups: ['Sleep and energy'] },
  { id: 'mood', title: 'Mood & Thinking', hint: 'Mood, stress, focus, memory', Icon: Smile, groups: ['Mood and feelings', 'Thinking and speech'] },
  { id: 'other', title: 'Other', hint: 'Swallowing, digestion, pain, good moments', Icon: Apple, groups: ['Body and digestion', 'Other'] },
] as const;

export function RecordMoment({ notebook, who, save, busy, go }: {
  notebook: Notebook;
  who: Who;
  save: (n: Notebook, message: string) => Promise<boolean>;
  busy: boolean;
  go: (v: View) => void;
}) {
  const [draft, setDraft] = useState<MomentDraft>(emptyDraft);
  const [error, setError] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number] | null>(null);
  const set = (patch: Partial<MomentDraft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setError('');
  };
  async function submit() {
    try {
      const entry = buildMoment(draft, who, 'touch');
      if (await save({ ...notebook, entries: [...notebook.entries, entry] }, 'Moment saved')) go('home');
    } catch (e) {
      setError(e instanceof Error && e.name !== 'ZodError' ? e.message : 'Please check the details.');
    }
  }
  const radios = <K extends 'tone' | 'severity' | 'medState'>(key: K, legend: string, options: [MomentDraft[K], string][]) => (
    <fieldset className="choice-row">
      <legend>{legend}</legend>
      {options.map(([v, label]) => (
        <label className="pick" key={label}>
          <input type="radio" name={key} checked={draft[key] === v} onChange={() => set({ [key]: v } as Partial<MomentDraft>)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
  if (!category)
    return (
      <>
        <header className="page-heading">
          <h1>Record a Moment</h1>
          <p>What would you like to record?</p>
        </header>
        {CATEGORIES.map((c) => (
          <button key={c.id} className="category" onClick={() => (c.id === 'medication' ? go('meds') : setCategory(c))}>
            <c.Icon size={34} aria-hidden="true" />
            <span><strong>{c.title}</strong><span>{c.hint}</span></span>
          </button>
        ))}
        <button className="button secondary big" onClick={() => go('talk')}><Mic size={22} /> Speak instead</button>
        <button className="text-button" onClick={() => go('sleep')}>Log last night’s sleep in detail</button>
      </>
    );
  return (
    <>
      <button className="text-button" onClick={() => setCategory(null)}><ArrowLeft size={20} /> Back</button>
      <header className="page-heading">
        <h1>{category.title}</h1>
        <p>Adding as {nameFor(notebook, who)}. Skip anything you like.</p>
      </header>
      <ExperiencePicker groups={[...category.groups]} value={draft.experiences} onChange={(experiences) => set({ experiences })} />
      {radios('severity', 'How severe was it?', [['Mild', 'Mild'], ['Moderate', 'Moderate'], ['Severe', 'Severe']])}
      {radios('tone', 'How was this moment?', [['good', 'Good'], ['neutral', 'Okay'], ['hard', 'Hard']])}
      <label className="field">
        Add a note (optional)
        <textarea rows={2} maxLength={5000} value={draft.words} onChange={(e) => set({ words: e.target.value })} placeholder="Speak with your keyboard mic, or type" />
      </label>
      <details className="more">
        <summary>Time and more detail</summary>
        <div className="when">
          <label className="field">Day<input type="date" max={dayKey()} value={draft.date} onChange={(e) => set({ date: e.target.value })} /></label>
          <label className="field">Time<input type="time" value={draft.time} onChange={(e) => set({ time: e.target.value })} /></label>
        </div>
        <label className="field">What was happening?<input value={draft.context} maxLength={500} onChange={(e) => set({ context: e.target.value })} /></label>
        <label className="field">How did it affect you?<input value={draft.impact} maxLength={500} onChange={(e) => set({ impact: e.target.value })} /></label>
        {radios('medState', 'Medicine, in your own judgement', [['On', 'On'], ['Off', 'Off'], ['Mixed', 'Mixed'], ['Unsure', 'Unsure']])}
        {notebook.priorities.length > 0 && (
          <label className="field">
            Did it touch something that matters to you?
            <select value={draft.priority} onChange={(e) => set({ priority: e.target.value })}>
              <option value="">No / skip</option>
              {notebook.priorities.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
        )}
      </details>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button primary big" disabled={busy} onClick={() => void submit()}>Save Observation</button>
    </>
  );
}
