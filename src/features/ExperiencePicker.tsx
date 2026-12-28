import { useState } from 'react';
import { Activity, Gauge, Hand, Scale, Snowflake, Waves, Grip, Footprints } from 'lucide-react';
import { CATALOGUE } from '../lib/catalogue';

const ICONS: Record<string, typeof Hand> = {
  Tremor: Hand, Stiffness: Grip, Slowness: Gauge, Freezing: Snowflake, 'Balance trouble': Scale,
  'Extra movements (dyskinesia)': Waves, 'Walking trouble': Footprints, 'Shuffling steps': Footprints,
};
export function ExperiencePicker({ value, onChange, groups }: {
  value: string[];
  onChange: (v: string[]) => void;
  groups?: string[];
}) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = groups ?? ['Movement'];
  const main = CATALOGUE.filter((g) => shown.includes(g.group)).flatMap((g) => g.items);
  const tile = (item: string) => {
    const Icon = ICONS[item] ?? Activity;
    return (
      <label className="tile" key={item}>
        <input type="checkbox" checked={value.includes(item)} onChange={() => onChange(value.includes(item) ? value.filter((v) => v !== item) : [...value, item])} />
        <Icon size={28} aria-hidden="true" />
        <span>{item}</span>
      </label>
    );
  };
  const others = value.filter((v) => !main.includes(v));
  return (
    <fieldset className="picker">
      <legend>What are you noticing?</legend>
      <div className="tiles">{[...main.slice(0, 6), ...main.slice(6).filter((i) => value.includes(i)), ...others].map(tile)}</div>
      {main.length > 6 && (
        <details className="more">
          <summary>More choices</summary>
          <div className="tiles">{main.slice(6).filter((i) => !value.includes(i)).map(tile)}</div>
        </details>
      )}
      <label className="find">
        Search all symptoms
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Type a word, like sleep" />
      </label>
      {q && <div className="tiles">{CATALOGUE.flatMap((g) => g.items).filter((i) => !value.includes(i) && i.toLowerCase().includes(q)).map(tile)}</div>}
    </fieldset>
  );
}
