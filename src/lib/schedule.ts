import { dayKey, type Entry, type Notebook } from './model';

export type Med = Notebook['schedule'][number];
export type Slot = { med: Med; time: string; at: Date; status: 'taken' | 'skipped' | 'open'; entry?: Entry };
const WINDOW = 90 * 60000;

/** Planned doses for one day, matched to what was actually marked. Never guesses "missed". */
export function slotsFor(n: Notebook, day: string): Slot[] {
  type Marked = Extract<Entry, { medication?: unknown }>;
  const marked = n.entries.filter(
    (e): e is Marked => (e.kind === 'dose' || e.kind === 'skip') && dayKey(new Date(e.t)) === day,
  );
  const used = new Set<string>();
  return n.schedule
    .flatMap((med) => med.times.map((time) => ({ med, time, at: new Date(`${day}T${time}:00`) })))
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .map((slot) => {
      const match = marked
        .filter((e) => !used.has(e.id) && e.medication?.name.toLowerCase() === slot.med.name.toLowerCase())
        .map((e) => ({ e, gap: Math.abs(Date.parse(e.t) - slot.at.getTime()) }))
        // A dose marked from the schedule names its planned time; others match by closeness.
        .map((x) => ({ ...x, gap: x.e.medication?.note === `Planned ${slot.time}` ? -1 : x.gap }))
        .filter((x) => x.gap <= WINDOW)
        .sort((a, b) => a.gap - b.gap)[0]?.e;
      if (match) used.add(match.id);
      return { ...slot, status: match ? (match.kind === 'skip' ? 'skipped' : 'taken') : 'open', entry: match };
    });
}
/** The dose to show first: earliest open one due by an hour from now, else the next one. */
export function nextSlot(n: Notebook, now = new Date()) {
  const open = slotsFor(n, dayKey(now)).filter((s) => s.status === 'open');
  return open.find((s) => s.at.getTime() <= now.getTime() + 3600000 && now.getTime() - s.at.getTime() < 3 * 3600000) ?? open.find((s) => s.at > now);
}
export function adherence(n: Notebook, start: string, end: string, now = new Date()) {
  let planned = 0, taken = 0, skipped = 0;
  for (let d = new Date(`${start}T12:00:00`); dayKey(d) <= end; d.setDate(d.getDate() + 1)) {
    slotsFor(n, dayKey(d))
      .filter((s) => s.at <= now)
      .forEach((s) => {
        planned++;
        if (s.status === 'taken') taken++;
        if (s.status === 'skipped') skipped++;
      });
  }
  return { planned, taken, skipped, unmarked: planned - taken - skipped };
}
export function markSlot(n: Notebook, slot: Slot, who: 'pd' | 'cp', kind: 'dose' | 'skip', when: Date): Notebook {
  const entry: Entry = {
    id: crypto.randomUUID(),
    kind,
    who,
    t: new Date(Math.min(when.getTime(), Date.now())).toISOString(),
    medication: { name: slot.med.name, amount: slot.med.amount, note: `Planned ${slot.time}` },
  };
  return { ...n, entries: [...n.entries, entry] };
}
export const tracks = (n: Notebook, key: 'meds' | 'sleep' | 'meals' | 'bowel' | 'symptoms') => n.tracking[key] !== false;
