/**
 * Global constants used by the pricing engine.
 *
 * Sources:
 * - https://docs.github.com/en/copilot/concepts/billing/usage-based-billing-for-individuals
 * - https://docs.github.com/en/copilot/concepts/billing/usage-based-billing-for-organizations-and-enterprises
 */

/** 1 GitHub AI Credit = $0.01 USD. */
export const CREDIT_USD = 0.01;

/** Tokens are priced per million. */
export const MILLION = 1_000_000;

/** Default workdays per month used by the calculator (≈ 261 / 12). */
export const WORKDAYS_PER_MONTH_DEFAULT = 22;

/**
 * Promotional credit window for existing Business / Enterprise customers
 * (June 1 – September 1, 2026). Plans expose `promoCreditsPerSeat` for this
 * window in addition to their standard `includedCreditsPerSeat`.
 */
export const PROMO_START = '2026-06-01';
export const PROMO_END = '2026-09-01';

/** ISO date string of the last time the pricing data was updated. */
export const PRICING_LAST_UPDATED = '2026-05-07';
