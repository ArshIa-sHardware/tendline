import { Utensils, Activity, BedDouble, Pill, Smile, Sun, Users, Waves } from 'lucide-react';
import { CATALOGUE } from '../lib/catalogue';
import { KIND_LABEL, nameFor, summarize, type Entry, type Notebook } from '../lib/model';

export type Topic = 'Movement' | 'Medication' | 'Sleep' | 'Mood' | 'Other';
const inGroups = (items: string[], ...groups: string[]) =>
  CATALOGUE.some((g) => groups.includes(g.group) && g.items.some((i) => items.includes(i)));
export function topics(e: Entry): Topic[] {
  if (e.kind === 'night' || e.kind === 'doze') return ['Sleep'];
  if (e.kind === 'dose' || e.kind === 'lax' || e.kind === 'skip') return ['Medication'];
  if (e.kind === 'meal') return ['Other'];
  if (e.kind === 'bm') return ['Other'];
  const out: Topic[] = [];
  if (e.kind === 'check') {
    if (e.data.moving) out.push('Movement');
    if (e.data.mood?.length) out.push('Mood');
    if (e.data.meds) out.push('Medication');
  } else if (e.kind === 'moment') {
    if (inGroups(e.experiences, 'Movement', 'Daily tasks')) out.push('Movement');
    if (inGroups(e.experiences, 'Sleep and energy')) out.push('Sleep');
    if (inGroups(e.experiences, 'Mood and feelings', 'Thinking and speech')) out.push('Mood');
    if (e.medState) out.push('Medication');
  }
  return out.length ? out : ['Other'];
}
/** Icon, short title and one line of detail for any saved entry. */
export function describe(e: Entry, n: Notebook) {
  const by = e.who === 'cp' ? ` · ${nameFor(n, 'cp')}` : '';
  if (e.kind === 'moment') {
    const title =
      e.experiences.join(', ') ||
      (e.medState ? { On: 'Medicine working', Off: 'Wearing off', Mixed: 'Medicine mixed', Unsure: 'Not sure if medicine is working' }[e.medState] : e.tone === 'good' ? 'A good moment' : 'A moment');
    const Icon = e.medState === 'On' ? Sun : e.who === 'cp' ? Users : e.tone === 'good' ? Smile : Waves;
    return { Icon, title: title + by, detail: e.words || e.impact || e.severity || e.context };
  }
  if (e.kind === 'night')
    return { Icon: BedDouble, title: `Sleep${by}`, detail: [e.data.rested, e.data.wakes != null ? `${e.data.wakes} awakenings` : ''].filter(Boolean).join(' · ') };
  if (e.kind === 'skip')
    return { Icon: Pill, title: `Skipped ${e.medication?.name ?? 'a dose'}${by}`, detail: '' };
  if (e.kind === 'meal') return { Icon: Utensils, title: `Ate a meal${by}`, detail: '' };
  if (e.kind === 'dose' || e.kind === 'lax')
    return { Icon: Pill, title: `${e.kind === 'lax' ? 'Laxative' : 'Took medicine'}${by}`, detail: e.medication ? `${e.medication.name}, ${e.medication.amount}` : 'Medicine not specified' };
  if (e.kind === 'check') return { Icon: Activity, title: `Symptom check-in${by}`, detail: summarize(e) };
  return { Icon: e.kind === 'doze' ? BedDouble : Activity, title: KIND_LABEL[e.kind] + by, detail: '' };
}
