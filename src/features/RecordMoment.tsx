import { useState } from 'react';
import { BedDouble, Mic, Pill } from 'lucide-react';
import { buildMoment, emptyDraft, type MomentDraft } from '../lib/moment';
import { dayKey, nameFor, type Notebook, type Who } from '../lib/model';
import type { View } from '../components/Workspace';
import { ExperiencePicker } from './ExperiencePicker';

export function RecordMoment({ notebook, who, save, busy, go }: {
  notebook: Notebook;
  who: Who;
  save: (n: Notebook, message: string) => Promise<boolean>;
  busy: boolean;
  go: (v: View) => void;
}) {
  const [draft, setDraft] = useState<MomentDraft>(emptyDraft);
  const [error, setError] = useState('');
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
  const ready = draft.experiences.length > 0 || draft.words.trim() !== '' || draft.tone === 'good';
  return (
    <>
      <header className="page-heading">
        <h1>What’s happening?</h1>
        <p>Tap anything that sounds like it.</p>
      </header>
      <div className="quick">
        <button type="button" onClick={() => go('meds')}><Pill size={22} aria-hidden="true" />Medicine</button>
        <button type="button" onClick={() => go('sleep')}><BedDouble size={22} aria-hidden="true" />Last night</button>
        <button type="button" onClick={() => go('talk')}><Mic size={22} aria-hidden="true" />Say it</button>
      </div>
      <ExperiencePicker value={draft.experiences} onChange={(experiences) => set({ experiences })} />
      <label className="symptom good">
        <span><strong>Something went well</strong><small>Good moments count too</small></span>
        <input type="checkbox" checked={draft.tone === 'good'} onChange={(e) => set({ tone: e.target.checked ? 'good' : '' })} />
      </label>
      <details className="more">
        <summary>Add a note, time or how bad</summary>
        <label className="field">Note<textarea rows={2} maxLength={5000} value={draft.words} onChange={(e) => set({ words: e.target.value })} /></label>
        {radios('severity', 'How bad?', [['Mild', 'Mild'], ['Moderate', 'Moderate'], ['Severe', 'Severe']])}
        {radios('medState', 'Medicine feels', [['On', 'On'], ['Off', 'Off'], ['Mixed', 'Mixed'], ['Unsure', 'Unsure']])}
        <div className="when">
          <label className="field">Day<input type="date" max={dayKey()} value={draft.date} onChange={(e) => set({ date: e.target.value })} /></label>
          <label className="field">Time<input type="time" value={draft.time} onChange={(e) => set({ time: e.target.value })} /></label>
        </div>
        <label className="field">What were you doing?<input value={draft.context} maxLength={500} onChange={(e) => set({ context: e.target.value })} /></label>
        <label className="field">How did it affect you?<input value={draft.impact} maxLength={500} onChange={(e) => set({ impact: e.target.value })} /></label>
      </details>
      {error && <p className="form-error" role="alert">{error}</p>}
      {ready && (
        <div className="savebar">
          <button className="button primary big" disabled={busy} onClick={() => void submit()}>
            {draft.experiences.length > 1 ? `Save ${draft.experiences.length} symptoms` : 'Save'}
          </button>
        </div>
      )}
    </>
  );
}
