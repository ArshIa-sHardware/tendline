import { atTime, dayKey, entrySchema, timeVal, type Entry, type MomentEntry, type Who } from './model';

export type MomentDraft = Omit<MomentEntry, 'id' | 'kind' | 'who' | 't' | 'recordedAt' | 'source'> & {
  date: string;
  time: string;
};
export const emptyDraft = (): MomentDraft => ({
  date: dayKey(),
  time: timeVal(),
  experiences: [],
  tone: '',
  words: '',
  context: '',
  impact: '',
  severity: '',
  medState: '',
  priority: '',
});
/** The one path that turns touch or typed input into a saved record. */
export function buildMoment(draft: MomentDraft, who: Who, source: MomentEntry['source']): Entry {
  const { date, time, ...rest } = draft;
  if (!rest.experiences.length && !rest.words.trim() && !rest.medState && !rest.tone)
    throw new Error('Choose an experience or write a few words.');
  return entrySchema.parse({
    ...rest,
    words: rest.words.trim(),
    id: crypto.randomUUID(),
    kind: 'moment',
    who,
    source,
    t: atTime(date, time),
    recordedAt: new Date().toISOString(),
  });
}
