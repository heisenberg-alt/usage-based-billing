import { useCallback } from 'react';
import { PERSONAS, type PersonaId } from '../data/personas';

interface MixSlidersProps {
  /** percentages keyed by persona; should sum to ~100 (we re-normalize on display). */
  value: Record<PersonaId, number>;
  onChange: (next: Record<PersonaId, number>) => void;
  /** total team headcount, used to display per-persona seat counts. */
  headcount: number;
}

/**
 * Auto-balancing 4-slider control. When the user moves one slider, the others
 * are scaled down/up so the total stays at 100%.
 */
export default function MixSliders({ value, onChange, headcount }: MixSlidersProps) {
  const handleChange = useCallback(
    (personaId: PersonaId, raw: number) => {
      const newVal = Math.max(0, Math.min(100, raw));
      const others = (Object.keys(value) as PersonaId[]).filter((k) => k !== personaId);
      const remaining = 100 - newVal;
      const otherTotal = others.reduce((s, k) => s + value[k], 0);
      let next: Record<PersonaId, number>;
      if (otherTotal <= 0) {
        const equal = remaining / others.length;
        next = { ...value, [personaId]: newVal };
        for (const k of others) next[k] = equal;
      } else {
        const scale = remaining / otherTotal;
        next = { ...value, [personaId]: newVal };
        for (const k of others) next[k] = value[k] * scale;
      }
      // Round to keep UI clean; redistribute residual to the dragged slider.
      const rounded = (Object.fromEntries(
        (Object.keys(next) as PersonaId[]).map((k) => [k, Math.round(next[k])]),
      ) as Record<PersonaId, number>);
      const drift = 100 - Object.values(rounded).reduce((s, n) => s + n, 0);
      rounded[personaId] = Math.max(0, Math.min(100, rounded[personaId] + drift));
      onChange(rounded);
    },
    [value, onChange],
  );

  return (
    <div role="group" aria-label="Developer mix percentages">
      {PERSONAS.map((persona) => {
        const pct = value[persona.id];
        const seats = (pct / 100) * headcount;
        return (
          <div className="mix-row" key={persona.id}>
            <div className="name" title={persona.blurb}>
              {persona.name}
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={pct}
              onChange={(e) => handleChange(persona.id, Number(e.target.value))}
              aria-label={`${persona.name} percentage`}
            />
            <div className="pct">{pct}%</div>
            <div className="head">{formatHeadcount(seats)} seats</div>
          </div>
        );
      })}
    </div>
  );
}

function formatHeadcount(n: number): string {
  if (n < 10) return n.toFixed(1).replace(/\.0$/, '');
  return Math.round(n).toLocaleString();
}
