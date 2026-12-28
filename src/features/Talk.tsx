import { useEffect, useRef, useState } from 'react';
import { extract, findTime } from '../lib/extract';
import { buildMoment, emptyDraft, type MomentDraft } from '../lib/moment';
import { fmtClock, type Notebook, type Who } from '../lib/model';
import { ExperiencePicker } from './ExperiencePicker';

type Step = 'start' | 'time' | 'impact' | 'review';
type Line = { from: 'app' | 'me'; text: string };
const ASK = {
  start: 'What happened? Say it any way you like.',
  time: 'About what time was it?',
  impact: 'Did it get in the way of anything?',
  review: 'Here is what I have. Please check it, then save.',
};

export function Talk({ notebook, who, save, busy }: {
  notebook: Notebook;
  who: Who;
  save: (n: Notebook, message: string) => Promise<boolean>;
  busy: boolean;
}) {
  const [lines, setLines] = useState<Line[]>([{ from: 'app', text: ASK.start }]);
  const [step, setStep] = useState<Step>('start');
  const [draft, setDraft] = useState<MomentDraft>(emptyDraft);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const last = lines[lines.length - 1];
    if (notebook.readAloud && lines.length > 1 && last.from === 'app' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(last.text));
    }
  }, [lines, notebook.readAloud]);
  useEffect(() => {
    if (lines.length > 1) end.current?.scrollIntoView?.({ block: 'nearest' });
  }, [lines]);

  function advance(next: Step, patch: Partial<MomentDraft>, said: string) {
    setDraft((d) => ({ ...d, ...patch }));
    setStep(next);
    setLines((l) => [...l, { from: 'me', text: said }, { from: 'app', text: ASK[next] }]);
    setText('');
    setError('');
  }
  function send() {
    const said = text.trim();
    if (!said) return;
    if (step === 'start') {
      const x = extract(said);
      const next: Step = !x.time ? 'time' : !x.impact ? 'impact' : 'review';
      advance(next, { words: said, experiences: x.experiences, context: x.context, impact: x.impact, time: x.time }, said);
    } else if (step === 'time') {
      const time = findTime(/\b(at|around)\b|[ap]\.?m|noon|clock/i.test(said) ? said : `at ${said}`);
      if (!time) return setError('I did not catch a time. Try "2 pm", or tap Skip.');
      advance(draft.impact ? 'review' : 'impact', { time }, said);
    } else if (step === 'impact') advance('review', { impact: said }, said);
  }
  function skip() {
    if (step === 'time') advance(draft.impact ? 'review' : 'impact', { time: '' }, 'Skip');
    else if (step === 'impact') advance('review', {}, 'Skip');
  }
  async function confirm() {
    try {
      if (!draft.time) return setError('Add a time before saving. An estimate is fine.');
      const entry = buildMoment(draft, who, 'text');
      if (await save({ ...notebook, entries: [...notebook.entries, entry] }, 'Moment saved')) {
        setDraft(emptyDraft());
        setStep('start');
        setLines((l) => [...l, { from: 'app', text: `Saved${draft.time ? ` for ${fmtClock(draft.time)}` : ''}. Anything else? You can tell me another moment.` }]);
      }
    } catch (e) {
      setError(e instanceof Error && e.name !== 'ZodError' ? e.message : 'Please check the details.');
    }
  }
  return (
    <>
      <header className="page-heading">
        <h1>Talk to Tendline</h1>
        <p>Demo helper. It matches key words on this device. It is not live AI.</p>
      </header>
      <div className="chat" role="log" aria-live="polite">
        {lines.map((l, i) => (
          <p key={i} className={`bubble ${l.from}`}><span className="sr-only">{l.from === 'me' ? 'You: ' : 'Tendline: '}</span>{l.text}</p>
        ))}
        <div ref={end} />
      </div>
      {step === 'review' ? (
        <section className="review">
          <label className="field">Your words<textarea rows={3} value={draft.words} onChange={(e) => setDraft({ ...draft, words: e.target.value })} /></label>
          <label className="field">Time<input type="time" value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} /></label>
          <label className="field">What was happening<input value={draft.context} onChange={(e) => setDraft({ ...draft, context: e.target.value })} /></label>
          <label className="field">How it affected you<input value={draft.impact} onChange={(e) => setDraft({ ...draft, impact: e.target.value })} /></label>
          <p><strong>Symptoms:</strong> {draft.experiences.join(', ') || 'none picked'}</p>
          <details className="more">
            <summary>Change symptoms</summary>
            <ExperiencePicker value={draft.experiences} onChange={(experiences) => setDraft({ ...draft, experiences })} />
          </details>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button primary big" disabled={busy} onClick={() => void confirm()}>Yes, save this</button>
          <button className="button secondary big" onClick={() => { setDraft(emptyDraft()); setStep('start'); setLines([{ from: 'app', text: ASK.start }]); setError(''); }}>Start over</button>
        </section>
      ) : (
        <form className="say" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <label className="field">
            Your answer
            <textarea rows={3} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <p className="field-hint">To speak instead of type, tap the microphone on your phone keyboard.</p>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button primary big">Send</button>
          {step !== 'start' && <button type="button" className="button secondary big" onClick={skip}>Skip</button>}
        </form>
      )}
    </>
  );
}
