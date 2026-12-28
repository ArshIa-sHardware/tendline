import { useState } from 'react';
import { AREAS, CATALOGUE, HELP } from '../lib/catalogue';

/** Browse first: people recognise a symptom when they see it described. */
export function ExperiencePicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [area, setArea] = useState(AREAS[0]);
  const items = area.groups.flatMap((g) => CATALOGUE.find((c) => c.group === g)!.items);
  return (
    <fieldset className="browse">
      <legend className="sr-only">Symptoms</legend>
      <div className="areas" role="group" aria-label="Area">
        {AREAS.map((a) => {
          const count = a.groups.flatMap((g) => CATALOGUE.find((c) => c.group === g)!.items).filter((i) => value.includes(i)).length;
          return (
            <button type="button" key={a.name} aria-pressed={a === area} onClick={() => setArea(a)}>
              {a.name}{count > 0 && <b>{count}</b>}
            </button>
          );
        })}
      </div>
      {items.map((item) => (
        <label className="symptom" key={item}>
          <span><strong>{item}</strong><small>{HELP[item]}</small></span>
          <input type="checkbox" checked={value.includes(item)} onChange={() => onChange(value.includes(item) ? value.filter((v) => v !== item) : [...value, item])} />
        </label>
      ))}
    </fieldset>
  );
}
