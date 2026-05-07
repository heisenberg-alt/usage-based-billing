/**
 * Pure pricing functions.
 *
 * Formulas
 * --------
 * Per-token cost (USD):
 *   cost = (input/1M) * inputRate
 *        + (cached/1M) * cachedRate
 *        + (output/1M) * outputRate
 *
 * AI Credits = USD / 0.01.
 *
 * For org plans (Business / Enterprise) included credits are pooled across
 * the billing entity:
 *   pool = seats * includedCreditsPerSeat
 *
 * For individual plans (Pro / Pro+) the allowance applies to the single
 * subscriber.
 */

import type { Model } from '../data/models';
import type { Plan, PlanId } from '../data/plans';
import type { Persona } from '../data/personas';
import { CREDIT_USD, MILLION, PROMO_END, PROMO_START } from '../data/constants';
import { getModel } from '../data/models';
import { normalizeModelMix } from '../data/personas';

export interface TokenBundle {
  input: number;
  cachedInput: number;
  output: number;
}

export interface CostResult {
  usd: number;
  credits: number;
  breakdown: {
    inputUsd: number;
    cachedInputUsd: number;
    outputUsd: number;
  };
}

/** Cost of a single interaction with a specific model. */
export function costForInteraction(model: Model, tokens: TokenBundle): CostResult {
  const { input, cachedInput, output } = model.pricePerMillion;
  const inputUsd = (tokens.input / MILLION) * input;
  const cachedInputUsd = (tokens.cachedInput / MILLION) * cachedInput;
  const outputUsd = (tokens.output / MILLION) * output;
  const usd = inputUsd + cachedInputUsd + outputUsd;
  return {
    usd,
    credits: usd / CREDIT_USD,
    breakdown: { inputUsd, cachedInputUsd, outputUsd },
  };
}

export interface PerModelTokens {
  modelId: string;
  tokens: TokenBundle;
}

/** Aggregate one persona's monthly tokens, split per model in their mix. */
export function personaMonthlyTokens(
  persona: Persona,
  workdaysPerMonth: number,
  knownModels: ReadonlyArray<Model>,
): PerModelTokens[] {
  const mix = normalizeModelMix(persona.defaultModelMix, knownModels);

  const promptInput = persona.promptsPerWorkday * persona.tokensPerPrompt.input;
  const promptOutput = persona.promptsPerWorkday * persona.tokensPerPrompt.output;
  const promptCached = persona.promptsPerWorkday * persona.tokensPerPrompt.cached;

  const agentInput = persona.agentRunsPerWorkday * persona.tokensPerAgentRun.input;
  const agentOutput = persona.agentRunsPerWorkday * persona.tokensPerAgentRun.output;
  const agentCached = persona.agentRunsPerWorkday * persona.tokensPerAgentRun.cached;

  const dailyInput = promptInput + agentInput;
  const dailyOutput = promptOutput + agentOutput;
  const dailyCached = promptCached + agentCached;

  const monthlyInput = dailyInput * workdaysPerMonth;
  const monthlyOutput = dailyOutput * workdaysPerMonth;
  const monthlyCached = dailyCached * workdaysPerMonth;

  return Object.entries(mix).map(([modelId, weight]) => ({
    modelId,
    tokens: {
      input: monthlyInput * weight,
      cachedInput: monthlyCached * weight,
      output: monthlyOutput * weight,
    },
  }));
}

/** Cost of one persona's full monthly usage across their model mix. */
export function personaMonthlyCost(
  persona: Persona,
  workdaysPerMonth: number,
  knownModels: ReadonlyArray<Model>,
): { usd: number; credits: number; perModel: Array<{ modelId: string; usd: number; credits: number }> } {
  const perModel = personaMonthlyTokens(persona, workdaysPerMonth, knownModels).map(
    ({ modelId, tokens }) => {
      const model = getModel(modelId);
      const c = costForInteraction(model, tokens);
      return { modelId, usd: c.usd, credits: c.credits };
    },
  );
  const usd = perModel.reduce((s, m) => s + m.usd, 0);
  return { usd, credits: usd / CREDIT_USD, perModel };
}

export interface TeamMixEntry {
  personaId: string;
  /** 0–100; the calculator normalizes if these don't sum to exactly 100. */
  percent: number;
}

export interface TeamCostInput {
  plan: Plan;
  /** Number of seats / individuals. For individual plans this is typically 1. */
  headcount: number;
  workdaysPerMonth: number;
  /** Persona id → percent of team. Normalized internally. */
  mix: TeamMixEntry[];
  /** All personas referenced in `mix`. */
  personas: ReadonlyArray<Persona>;
  /** Catalog of known models for mix normalization. */
  models: ReadonlyArray<Model>;
  /** When true, use the promotional included-credits amount. */
  applyPromo: boolean;
}

export interface TeamPersonaBreakdown {
  personaId: string;
  headcount: number;
  usd: number;
  credits: number;
  perModel: Array<{ modelId: string; usd: number; credits: number }>;
}

export interface TeamCostResult {
  seatUsd: number;
  includedCredits: number;
  includedCreditsPerSeat: number;
  usingPromo: boolean;
  totalCreditsUsed: number;
  overageCredits: number;
  overageUsd: number;
  totalUsd: number;
  perPersona: TeamPersonaBreakdown[];
  perModel: Array<{ modelId: string; usd: number; credits: number }>;
}

/**
 * Compute total monthly cost for a team on a given plan.
 *
 * The math:
 *   1. Distribute headcount across personas using `mix` (normalized).
 *   2. For each persona, compute per-model usage, then sum.
 *   3. Compare total usage credits against the included pool.
 *      - Pool = headcount * includedCreditsPerSeat (or the promo amount when
 *        `applyPromo` is true and the plan offers a promo).
 *      - Overage = max(0, used - pool).
 *      - Overage USD = overage * 0.01.
 *   4. Total = seat $ + overage $.
 */
export function teamMonthlyCost(input: TeamCostInput): TeamCostResult {
  const {
    plan,
    headcount,
    workdaysPerMonth,
    mix,
    personas,
    models,
    applyPromo,
  } = input;

  // Normalize headcount across personas.
  const totalPercent = mix.reduce((s, m) => s + Math.max(0, m.percent), 0);
  const headcountByPersona: Record<string, number> = {};
  if (totalPercent > 0) {
    for (const m of mix) {
      headcountByPersona[m.personaId] =
        (Math.max(0, m.percent) / totalPercent) * headcount;
    }
  }

  const perPersona: TeamPersonaBreakdown[] = [];
  const perModelTotals = new Map<string, { usd: number; credits: number }>();

  for (const persona of personas) {
    const seats = headcountByPersona[persona.id] ?? 0;
    if (seats <= 0) continue;
    const usage = personaMonthlyCost(persona, workdaysPerMonth, models);
    const scaledPerModel = usage.perModel.map((m) => ({
      modelId: m.modelId,
      usd: m.usd * seats,
      credits: m.credits * seats,
    }));
    perPersona.push({
      personaId: persona.id,
      headcount: seats,
      usd: usage.usd * seats,
      credits: usage.credits * seats,
      perModel: scaledPerModel,
    });
    for (const m of scaledPerModel) {
      const cur = perModelTotals.get(m.modelId) ?? { usd: 0, credits: 0 };
      perModelTotals.set(m.modelId, {
        usd: cur.usd + m.usd,
        credits: cur.credits + m.credits,
      });
    }
  }

  const totalCreditsUsed = perPersona.reduce((s, p) => s + p.credits, 0);

  const usingPromo = applyPromo && plan.promoCreditsPerSeat !== null;
  const includedCreditsPerSeat = usingPromo
    ? plan.promoCreditsPerSeat ?? plan.includedCreditsPerSeat
    : plan.includedCreditsPerSeat;
  const includedCredits = includedCreditsPerSeat * headcount;

  const overageCredits = Math.max(0, totalCreditsUsed - includedCredits);
  const overageUsd = overageCredits * CREDIT_USD;
  const seatUsd = plan.seatPriceUsd * headcount;
  const totalUsd = seatUsd + overageUsd;

  const perModel = Array.from(perModelTotals.entries())
    .map(([modelId, v]) => ({ modelId, usd: v.usd, credits: v.credits }))
    .sort((a, b) => b.credits - a.credits);

  return {
    seatUsd,
    includedCredits,
    includedCreditsPerSeat,
    usingPromo,
    totalCreditsUsed,
    overageCredits,
    overageUsd,
    totalUsd,
    perPersona,
    perModel,
  };
}

/** Quick helper to compare the same workload across all selectable plans. */
export function compareAcrossPlans(
  base: Omit<TeamCostInput, 'plan'>,
  plans: ReadonlyArray<Plan>,
): Array<{ plan: Plan; result: TeamCostResult }> {
  return plans.map((plan) => ({
    plan,
    result: teamMonthlyCost({ ...base, plan }),
  }));
}

/**
 * True when the current date falls inside the existing-customer promo window
 * (June 1 – September 1, 2026).
 */
export function isPromoActive(now: Date = new Date()): boolean {
  const t = now.toISOString().slice(0, 10);
  return t >= PROMO_START && t < PROMO_END;
}

/** Convenience: format USD with two decimals, falling back gracefully. */
export function formatUsd(usd: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(usd);
}

/** Convenience: format a credit count with thousands separators. */
export function formatCredits(credits: number): string {
  if (!Number.isFinite(credits)) return '0';
  if (credits < 1) return credits.toFixed(2);
  if (credits < 100) return credits.toFixed(1);
  return Math.round(credits).toLocaleString('en-US');
}

export type { PlanId };
