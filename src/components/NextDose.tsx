import { Check } from 'lucide-react';
import { fmtClock, type Notebook, type Who } from '../lib/model';
import { markSlot, nextSlot } from '../lib/schedule';

export function NextDose({ notebook, who, save, busy, onSetup }: {
  notebook: Notebook;
  who: Who;
  save: (n: Notebook, message: string) => Promise<boolean>;
  busy: boolean;
  onSetup: () => void;
}) {
  if (!notebook.schedule.length)
    return (
      <button className="dose-card empty-dose" onClick={onSetup}>
        <strong>Add your medicine times</strong>
        <span>Then taking a dose is one tap.</span>
      </button>
    );
  const slot = nextSlot(notebook);
  if (!slot)
    return (
      <div className="dose-card done">
        <Check size={28} aria-hidden="true" />
        <strong>All of today’s doses are marked</strong>
      </div>
    );
  const now = new Date();
  const late = now.getTime() - slot.at.getTime() > 20 * 60000;
  const label = `${slot.med.name}, ${slot.med.amount}`;
  return (
    <section className="dose-card" aria-label="Next dose">
      <p className="due">{slot.at > now ? 'Next dose' : 'Dose due'} · {fmtClock(slot.time)}</p>
      <strong>{label}</strong>
      <button className="button primary big" disabled={busy} onClick={() => void save(markSlot(notebook, slot, who, 'dose', now), `Taken: ${slot.med.name}`)}>
        <Check size={26} /> Took it{late ? ' just now' : ''}
      </button>
      <div className="dose-more">
        {late && (
          <button className="text-button" disabled={busy} onClick={() => void save(markSlot(notebook, slot, who, 'dose', slot.at), `Taken at ${fmtClock(slot.time)}`)}>
            Took it at {fmtClock(slot.time)}
          </button>
        )}
        <button className="text-button" disabled={busy} onClick={() => void save(markSlot(notebook, slot, who, 'skip', now), `Marked as skipped`)}>
          Skipped this one
        </button>
      </div>
    </section>
  );
}
