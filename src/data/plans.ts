/**
 * GitHub Copilot plans under the new usage-based billing model
 * (effective June 1, 2026).
 *
 * - `seatPriceUsd` is the published seat or subscription price.
 * - `includedCreditsPerSeat` is the standard monthly AI Credit allowance.
 *   Pro / Pro+ allowances scale 1:1 with subscription price (Pro $10 = 1,000
 *   credits; Pro+ $39 = 3,900 credits). Business and Enterprise include 1,900
 *   and 3,900 credits per seat respectively.
 * - `promoCreditsPerSeat` is the promotional included amount during the
 *   June 1 – September 1, 2026 window for existing Business / Enterprise
 *   customers (3,000 / 7,000 credits per seat).
 * - `pooled` indicates whether unused credits pool across the billing entity
 *   (org-level plans only).
 *
 * Sources:
 * - https://docs.github.com/en/copilot/get-started/plans
 * - https://docs.github.com/en/copilot/concepts/billing/usage-based-billing-for-organizations-and-enterprises
 * - https://github.blog/news-insights/company-news/github-copilot-is-moving-to-usage-based-billing/
 */

export type PlanId = 'free' | 'pro' | 'pro-plus' | 'business' | 'enterprise';
export type PlanAudience = 'individual' | 'organization';

export interface Plan {
  id: PlanId;
  name: string;
  audience: PlanAudience;
  seatPriceUsd: number;
  includedCreditsPerSeat: number;
  promoCreditsPerSeat: number | null;
  pooled: boolean;
  tagline: string;
  notes: string;
  /** Whether the plan can be selected in the calculator. */
  selectableInCalculator: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Copilot Free',
    audience: 'individual',
    seatPriceUsd: 0,
    includedCreditsPerSeat: 0,
    promoCreditsPerSeat: null,
    pooled: false,
    tagline: 'Try Copilot at no cost',
    notes:
      '50 chat / agent requests and 2,000 completions per month. No paid AI Credits.',
    selectableInCalculator: false,
  },
  {
    id: 'pro',
    name: 'Copilot Pro',
    audience: 'individual',
    seatPriceUsd: 10,
    includedCreditsPerSeat: 1000,
    promoCreditsPerSeat: null,
    pooled: false,
    tagline: 'For individual developers',
    notes:
      'Unlimited completions, premium models in chat, agent mode, and 1,000 monthly AI Credits ($10).',
    selectableInCalculator: true,
  },
  {
    id: 'pro-plus',
    name: 'Copilot Pro+',
    audience: 'individual',
    seatPriceUsd: 39,
    includedCreditsPerSeat: 3900,
    promoCreditsPerSeat: null,
    pooled: false,
    tagline: 'For AI power users',
    notes:
      'Everything in Pro plus all frontier models (Opus 4.7, GPT-5.5, etc.) and 3,900 monthly AI Credits.',
    selectableInCalculator: true,
  },
  {
    id: 'business',
    name: 'Copilot Business',
    audience: 'organization',
    seatPriceUsd: 19,
    includedCreditsPerSeat: 1900,
    promoCreditsPerSeat: 3000,
    pooled: true,
    tagline: 'For teams and organizations',
    notes:
      'Centralized policy, audit logs, content exclusion, and 1,900 monthly AI Credits per seat (3,000 promo Jun–Aug 2026), pooled across the org.',
    selectableInCalculator: true,
  },
  {
    id: 'enterprise',
    name: 'Copilot Enterprise',
    audience: 'organization',
    seatPriceUsd: 39,
    includedCreditsPerSeat: 3900,
    promoCreditsPerSeat: 7000,
    pooled: true,
    tagline: 'For enterprises on GHEC',
    notes:
      'Everything in Business plus all premium models, GitHub Spark, and 3,900 monthly AI Credits per seat (7,000 promo Jun–Aug 2026), pooled.',
    selectableInCalculator: true,
  },
];

export function getPlan(id: PlanId): Plan {
  const plan = PLANS.find((p) => p.id === id);
  if (!plan) throw new Error(`Unknown plan: ${id}`);
  return plan;
}
