import { useState } from 'react';
import type { Notebook, Who } from '../lib/model';

/** First visit only: names and role. Everything else can wait. */
export function Welcome({ notebook, save, busy, onDone }: {
  notebook: Notebook;
  save: (n: Notebook, message: string) => Promise<boolean>;
  busy: boolean;
  onDone: (who: Who, addMeds: boolean) => void;
}) {
  const [role, setRole] = useState<Who>('pd');
  const [pd, setPd] = useState('');
  const [cp, setCp] = useState('');
  const [error, setError] = useState('');
  async function finish(addMeds: boolean) {
    if (!pd.trim()) return setError(role === 'pd' ? 'Add your first name.' : 'Add the name of the person you care for.');
    const ok = await save({ ...notebook, names: { pd: pd.trim(), cp: cp.trim() } }, 'Welcome to Tendline');
    if (ok) onDone(role, addMeds);
  }
  return (
    <div className="welcome">
      <header className="page-heading">
        <h1>Welcome to Tendline</h1>
        <p>A simple daybook for Parkinson’s, for you and the people who help you.</p>
      </header>
      <fieldset className="choice-row">
        <legend>Who is setting this up?</legend>
        <label className="pick"><input type="radio" name="role" checked={role === 'pd'} onChange={() => setRole('pd')} /><span>I have Parkinson’s</span></label>
        <label className="pick"><input type="radio" name="role" checked={role === 'cp'} onChange={() => setRole('cp')} /><span>I’m a care partner</span></label>
      </fieldset>
      <label className="field">
        {role === 'pd' ? 'Your first name' : 'Name of the person you care for'}
        <input value={pd} maxLength={200} autoComplete={role === 'pd' ? 'given-name' : 'off'} onChange={(e) => { setPd(e.target.value); setError(''); }} />
      </label>
      <label className="field">
        {role === 'pd' ? 'Care partner’s name (optional)' : 'Your first name'}
        <input value={cp} maxLength={200} autoComplete={role === 'cp' ? 'given-name' : 'off'} onChange={(e) => setCp(e.target.value)} />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button primary big" disabled={busy} onClick={() => void finish(true)}>Next: add medicine times</button>
      <button className="button secondary big" disabled={busy} onClick={() => void finish(false)}>Skip medicine for now</button>
      <p className="field-hint">You can change names, medicine and what you track later in Settings.</p>
    </div>
  );
}
