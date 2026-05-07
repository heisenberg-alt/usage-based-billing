import { describe, expect, it } from 'vitest';
import {
  costForInteraction,
  isPromoActive,
  personaMonthlyCost,
  teamMonthlyCost,
} from '../pricing';
import { encodeState, decodeState } from '../shareUrl';
import { getModel, MODELS } from '../../data/models';
import { getPlan } from '../../data/plans';
import { PERSONAS, getPersona } from '../../data/personas';

describe('costForInteraction', () => {
  it('reproduces the inspiration tool worked example exactly', () => {
    // 2,000 input + 500 output on GPT-4.1 ($2 / $8 per 1M).
    const result = costForInteraction(getModel('gpt-4-1'), {
      input: 2000,
      cachedInput: 0,
      output: 500,
    });
    expect(result.usd).toBeCloseTo(0.008, 6);
    expect(result.credits).toBeCloseTo(0.8, 6);
  });

  it('charges cached tokens at the cached rate', () => {
    // Claude Haiku 4.5: input $1, cached $0.10, output $5 per 1M.
    const result = costForInteraction(getModel('claude-haiku-4-5'), {
      input: 1_000_000,
      cachedInput: 1_000_000,
      output: 1_000_000,
    });
    // 1.00 + 0.10 + 5.00 = $6.10
    expect(result.usd).toBeCloseTo(6.1, 6);
  });
});

describe('personaMonthlyCost', () => {
  it('returns zero usage when the persona has no prompts and no agent runs', () => {
    const persona = {
      ...getPersona('light'),
      promptsPerWorkday: 0,
      agentRunsPerWorkday: 0,
    };
    const result = personaMonthlyCost(persona, 22, MODELS);
    expect(result.usd).toBe(0);
    expect(result.credits).toBe(0);
  });

  it('scales linearly with workdays', () => {
    const persona = getPersona('medium');
    const a = personaMonthlyCost(persona, 10, MODELS);
    const b = personaMonthlyCost(persona, 20, MODELS);
    expect(b.usd).toBeCloseTo(a.usd * 2, 6);
  });
});

describe('teamMonthlyCost', () => {
  it('pools included credits across seats for org plans', () => {
    const result = teamMonthlyCost({
      plan: getPlan('business'),
      headcount: 10,
      workdaysPerMonth: 22,
      mix: [{ personaId: 'light', percent: 100 }],
      personas: [getPersona('light')],
      models: MODELS,
      applyPromo: false,
    });
    // Business: 1,900 credits per seat × 10 seats = 19,000 included.
    expect(result.includedCredits).toBe(19_000);
    expect(result.includedCreditsPerSeat).toBe(1900);
    expect(result.usingPromo).toBe(false);
  });

  it('uses promo credits when applyPromo is true and plan offers a promo', () => {
    const result = teamMonthlyCost({
      plan: getPlan('enterprise'),
      headcount: 5,
      workdaysPerMonth: 22,
      mix: [{ personaId: 'light', percent: 100 }],
      personas: [getPersona('light')],
      models: MODELS,
      applyPromo: true,
    });
    // Enterprise promo: 7,000 × 5 = 35,000.
    expect(result.includedCredits).toBe(35_000);
    expect(result.usingPromo).toBe(true);
  });

  it('ignores promo flag for plans without a promo', () => {
    const result = teamMonthlyCost({
      plan: getPlan('pro'),
      headcount: 1,
      workdaysPerMonth: 22,
      mix: [{ personaId: 'medium', percent: 100 }],
      personas: [getPersona('medium')],
      models: MODELS,
      applyPromo: true,
    });
    expect(result.usingPromo).toBe(false);
    expect(result.includedCredits).toBe(1000);
  });

  it('produces overage when usage exceeds the pooled allowance', () => {
    const result = teamMonthlyCost({
      plan: getPlan('business'),
      headcount: 50,
      workdaysPerMonth: 22,
      mix: [
        { personaId: 'light', percent: 10 },
        { personaId: 'medium', percent: 30 },
        { personaId: 'heavy', percent: 40 },
        { personaId: 'power', percent: 20 },
      ],
      personas: PERSONAS,
      models: MODELS,
      applyPromo: false,
    });
    expect(result.overageCredits).toBeGreaterThan(0);
    expect(result.totalUsd).toBeGreaterThan(result.seatUsd);
  });

  it('returns no overage when headcount is zero', () => {
    const result = teamMonthlyCost({
      plan: getPlan('business'),
      headcount: 0,
      workdaysPerMonth: 22,
      mix: [{ personaId: 'medium', percent: 100 }],
      personas: [getPersona('medium')],
      models: MODELS,
      applyPromo: false,
    });
    expect(result.totalCreditsUsed).toBe(0);
    expect(result.overageCredits).toBe(0);
    expect(result.totalUsd).toBe(0);
  });

  it('treats unbalanced mix percentages as proportional weights', () => {
    // 1:1 ratio whether expressed as 50/50 or 10/10.
    const a = teamMonthlyCost({
      plan: getPlan('business'),
      headcount: 10,
      workdaysPerMonth: 22,
      mix: [
        { personaId: 'light', percent: 50 },
        { personaId: 'heavy', percent: 50 },
      ],
      personas: [getPersona('light'), getPersona('heavy')],
      models: MODELS,
      applyPromo: false,
    });
    const b = teamMonthlyCost({
      plan: getPlan('business'),
      headcount: 10,
      workdaysPerMonth: 22,
      mix: [
        { personaId: 'light', percent: 10 },
        { personaId: 'heavy', percent: 10 },
      ],
      personas: [getPersona('light'), getPersona('heavy')],
      models: MODELS,
      applyPromo: false,
    });
    expect(a.totalCreditsUsed).toBeCloseTo(b.totalCreditsUsed, 4);
  });
});

describe('isPromoActive', () => {
  it('is true on Jun 1 2026 and false on Sep 1 2026', () => {
    expect(isPromoActive(new Date('2026-06-01T00:00:00Z'))).toBe(true);
    expect(isPromoActive(new Date('2026-08-31T23:00:00Z'))).toBe(true);
    expect(isPromoActive(new Date('2026-09-01T00:00:00Z'))).toBe(false);
    expect(isPromoActive(new Date('2026-05-31T00:00:00Z'))).toBe(false);
  });
});

describe('shareUrl codec', () => {
  it('round-trips state', () => {
    const defaults = {
      plan: 'business' as const,
      headcount: 10,
      workdays: 22,
      applyPromo: true,
      mix: { light: 50, medium: 30, heavy: 15, power: 5 },
    };
    const state = {
      plan: 'enterprise' as const,
      headcount: 250,
      workdays: 20,
      applyPromo: false,
      mix: { light: 10, medium: 30, heavy: 40, power: 20 },
    };
    const decoded = decodeState(encodeState(state), defaults);
    expect(decoded).toEqual(state);
  });

  it('falls back to defaults when query is empty', () => {
    const defaults = {
      plan: 'business' as const,
      headcount: 10,
      workdays: 22,
      applyPromo: true,
      mix: { light: 50, medium: 30, heavy: 15, power: 5 },
    };
    expect(decodeState('', defaults)).toEqual(defaults);
  });
});
