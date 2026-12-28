/**
 * Demo "Talk to Tendline" reader. Fixed keyword rules that run on the device.
 * It is NOT AI and sends nothing anywhere. A real provider would replace extract().
 */
import { pad } from './model';
const RULES: [RegExp, string][] = [
  [/\b(tremor|trembl\w*|shak(e|es|ing|y)|shook)\b/i, 'Tremor'],
  [/\b(stiff\w*|rigid)\b/i, 'Stiffness'],
  [/\b(slow|slowed|slowness|sluggish)\b/i, 'Slowness'],
  [/\b(froze|frozen|freez\w*|stuck to the floor)\b/i, 'Freezing'],
  [/\b(balance|unsteady|wobbl\w*)\b/i, 'Balance trouble'],
  [/\b(dyskinesia|jerk\w*)\b/i, 'Extra movements (dyskinesia)'],
  [/\b(fell|fall|stumbl\w*|tripped)\b(?!\s+asleep)/i, 'Fall or near fall'],
  [/\b(shuffl\w*)\b/i, 'Shuffling steps'],
  [/\b(cramp\w*)\b/i, 'Cramps or curling toes'],
  [/\b(button\w*|getting dressed)\b/i, 'Getting dressed'],
  [/\b(handwriting|writing)\b/i, 'Writing'],
  [/\b(insomnia|(couldn'?t|can'?t|could not|cannot) (fall a|get to )?sleep|trouble sleeping|awake all night)\b/i, 'Insomnia'],
  [/\b(tired|exhausted|fatigue\w*|no energy)\b/i, 'Fatigue'],
  [/\b(sleepy|dozed|dozing|nodded off)\b/i, 'Daytime sleepiness'],
  [/\b(pain\w*|hurt\w*|ache\w*|aching)\b/i, 'Pain'],
  [/\b(sad|depressed|feeling low|down today)\b/i, 'Low mood'],
  [/\b(anxious|anxiety|worried|nervous)\b/i, 'Anxiety'],
  [/\b(dizzy|dizziness|lightheaded)\b/i, 'Dizzy on standing'],
  [/\b(constipat\w*)\b/i, 'Constipation'],
  [/\b(swallow\w*|chok\w*)\b/i, 'Swallowing'],
  [/\b(forgot\w*|memory)\b/i, 'Memory'],
  [/\b(slur\w*|mumbl\w*|quiet voice)\b/i, 'Soft or slurred speech'],
];
const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 };
/** Returns HH:MM only when a clock time was actually said. */
export function findTime(text: string): string {
  const m = text.match(
    /(?:\b(?:at|around|about)\s+)?\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?::(\d{2}))?\s*(a\.?m\.?|p\.?m\.?|o'?clock)|\b(?:at|around)\s+(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?::(\d{2}))?\b/i,
  );
  if (/\bnoon\b/i.test(text)) return '12:00';
  if (!m) return '';
  const raw = (m[1] || m[4]).toLowerCase();
  let hour = WORDS[raw] ?? Number(raw);
  const minute = Number(m[2] || m[5] || 0);
  const half = (m[3] || '').toLowerCase();
  if (hour > 23 || minute > 59) return '';
  if (half.startsWith('p') && hour < 12) hour += 12;
  else if (half.startsWith('a') && hour === 12) hour = 0;
  else if (!half.startsWith('a') && !half.startsWith('p') && hour >= 1 && hour <= 6) hour += 12;
  return `${pad(hour)}:${pad(minute)}`;
}
export function extract(text: string) {
  const found = new Set<string>();
  for (const clause of text.split(/[.!?;]|\bbut\b/i)) {
    for (const [rule, label] of RULES) {
      const hit = clause.match(rule);
      if (!hit) continue;
      const before = clause.slice(0, hit.index).split(/\s+/).slice(-4).join(' ');
      if (!/\b(no|not|never|without|didn'?t|wasn'?t|isn'?t)\b/i.test(before)) found.add(label);
    }
  }
  const impact = text.match(/\b((?:I |he |she |they )?(?:had to|couldn'?t|could not|wasn'?t able to)\b[^.!?]*)/i);
  const context = text.match(/\b((?:while|when I was|when he was|when she was|in the)\s+[^.,!?]+)/i);
  return {
    experiences: [...found],
    time: findTime(text),
    impact: impact?.[1].trim() ?? '',
    context: context?.[1].trim() ?? '',
  };
}
