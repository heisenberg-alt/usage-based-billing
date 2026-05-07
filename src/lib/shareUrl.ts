/**
 * Encode / decode calculator inputs to a short URL query string so that
 * customers can share scenarios. Keys are intentionally short.
 */

import type { PlanId } from '../data/plans';
import type { PersonaId } from '../data/personas';

export interface ShareableState {
  plan: PlanId;
  headcount: number;
  workdays: number;
  applyPromo: boolean;
  mix: Record<PersonaId, number>;
}

const KEY = {
  plan: 'p',
  headcount: 'n',
  workdays: 'd',
  applyPromo: 'promo',
  light: 'l',
  medium: 'm',
  heavy: 'h',
  power: 'pw',
} as const;

export function encodeState(state: ShareableState): string {
  const sp = new URLSearchParams();
  sp.set(KEY.plan, state.plan);
  sp.set(KEY.headcount, String(state.headcount));
  sp.set(KEY.workdays, String(state.workdays));
  sp.set(KEY.applyPromo, state.applyPromo ? '1' : '0');
  sp.set(KEY.light, String(state.mix.light));
  sp.set(KEY.medium, String(state.mix.medium));
  sp.set(KEY.heavy, String(state.mix.heavy));
  sp.set(KEY.power, String(state.mix.power));
  return sp.toString();
}

const VALID_PLANS: ReadonlySet<PlanId> = new Set([
  'free',
  'pro',
  'pro-plus',
  'business',
  'enterprise',
]);

function num(sp: URLSearchParams, key: string, fallback: number): number {
  const raw = sp.get(key);
  if (raw === null) return fallback;
  const v = Number(raw);
  return Number.isFinite(v) ? v : fallback;
}

export function decodeState(
  query: string,
  defaults: ShareableState,
): ShareableState {
  const sp = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query);
  const plan = (sp.get(KEY.plan) as PlanId) ?? defaults.plan;
  return {
    plan: VALID_PLANS.has(plan) ? plan : defaults.plan,
    headcount: Math.max(0, Math.round(num(sp, KEY.headcount, defaults.headcount))),
    workdays: Math.max(1, Math.round(num(sp, KEY.workdays, defaults.workdays))),
    applyPromo:
      sp.has(KEY.applyPromo) ? sp.get(KEY.applyPromo) === '1' : defaults.applyPromo,
    mix: {
      light: num(sp, KEY.light, defaults.mix.light),
      medium: num(sp, KEY.medium, defaults.mix.medium),
      heavy: num(sp, KEY.heavy, defaults.mix.heavy),
      power: num(sp, KEY.power, defaults.mix.power),
    },
  };
}
