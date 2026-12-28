import { describe, expect, it } from 'vitest';
import { extract } from '../src/lib/extract';
import { buildMoment, emptyDraft } from '../src/lib/moment';
import { freshState, parseBackup } from '../src/lib/model';
import { backupText } from '../src/lib/export';
import { reportText, visitReport } from '../src/lib/report';
import { ALL_EXPERIENCES } from '../src/lib/catalogue';

const draft = { ...emptyDraft(), time: '00:00', experiences: ['Freezing'], words: 'Foot stuck' };
describe('moments', () => {
  it('has 49 distinct options', () => expect(new Set(ALL_EXPERIENCES).size).toBe(49));
  it('gives touch and text the same shape and keeps the author', () => {
    const a = buildMoment(draft, 'pd', 'touch'), b = buildMoment(draft, 'cp', 'text');
    expect(Object.keys(a).sort()).toEqual(Object.keys(b).sort());
    expect(b.who).toBe('cp');
  });
  it('refuses an empty moment', () => expect(() => buildMoment(emptyDraft(), 'pd', 'touch')).toThrow());
  it('survives backup and appears in the visit note', () => {
    const n = { ...freshState(), entries: [buildMoment(draft, 'pd', 'touch')] };
    expect(parseBackup(JSON.parse(backupText(n))).entries).toHaveLength(1);
    expect(reportText(n, visitReport(n, 14))).toContain('Freezing');
  });
  it('reads only what was said', () => {
    const x = extract('My left foot kept freezing when I was turning in the kitchen around one. I had to stop.');
    expect(x.experiences).toEqual(['Freezing']);
    expect(x.time).toBe('13:00');
    expect(extract('No tremor today, but I did not fall.').experiences).toEqual([]);
    expect(extract('It happened after lunch').time).toBe('');
  });
});
