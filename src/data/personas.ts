/**
 * Developer personas used to estimate Copilot usage.
 *
 * Each persona describes a typical workday in terms of:
 *   - prompts/day  (chat questions, edits, refactors)
 *   - agent runs/day  (multi-step autonomous sessions)
 *   - average input / output / cached tokens per interaction
 *   - default model mix (must sum to 1.0)
 *
 * These are reasonable defaults derived from public guidance — not
 * authoritative measurements. The Calculator surfaces every number so
 * customers can adjust to match their own telemetry.
 */

import type { Model } from './models';

export type PersonaId = 'light' | 'medium' | 'heavy' | 'power';

export interface PersonaUsage {
  promptsPerWorkday: number;
  agentRunsPerWorkday: number;
  /** Per chat / edit prompt. */
  tokensPerPrompt: { input: number; output: number; cached: number };
  /** Per autonomous agent run (multi-step, often multi-file). */
  tokensPerAgentRun: { input: number; output: number; cached: number };
}

export interface Persona extends PersonaUsage {
  id: PersonaId;
  name: string;
  blurb: string;
  /** Model id → weight; weights are normalized to sum to 1.0. */
  defaultModelMix: Record<string, number>;
}

export const PERSONAS: Persona[] = [
  {
    id: 'light',
    name: 'Light',
    blurb:
      'Occasional chat questions and tab completions. Mostly small edits in a single file.',
    promptsPerWorkday: 8,
    agentRunsPerWorkday: 0,
    tokensPerPrompt: { input: 1500, output: 350, cached: 500 },
    tokensPerAgentRun: { input: 0, output: 0, cached: 0 },
    defaultModelMix: {
      'gpt-5-mini': 0.6,
      'gpt-4-1': 0.3,
      'claude-haiku-4-5': 0.1,
    },
  },
  {
    id: 'medium',
    name: 'Medium',
    blurb:
      'Daily chat-driven coding plus a couple of small agent runs. Typical day-to-day developer.',
    promptsPerWorkday: 25,
    agentRunsPerWorkday: 2,
    tokensPerPrompt: { input: 3000, output: 700, cached: 1500 },
    tokensPerAgentRun: { input: 25_000, output: 4_000, cached: 15_000 },
    defaultModelMix: {
      'gpt-4-1': 0.4,
      'claude-sonnet-4-6': 0.3,
      'gpt-5-mini': 0.2,
      'gemini-3-1-pro': 0.1,
    },
  },
  {
    id: 'heavy',
    name: 'Heavy',
    blurb:
      'Constant chat, frequent multi-file refactors, and several agent runs per day across the codebase.',
    promptsPerWorkday: 50,
    agentRunsPerWorkday: 6,
    tokensPerPrompt: { input: 5000, output: 1200, cached: 3000 },
    tokensPerAgentRun: { input: 60_000, output: 8_000, cached: 40_000 },
    defaultModelMix: {
      'claude-sonnet-4-6': 0.45,
      'gpt-5-2-codex': 0.25,
      'gpt-5-4': 0.2,
      'gemini-3-1-pro': 0.1,
    },
  },
  {
    id: 'power',
    name: 'Power user',
    blurb:
      'Long autonomous agent sessions on large repos using frontier models. Pushes the limits.',
    promptsPerWorkday: 70,
    agentRunsPerWorkday: 12,
    tokensPerPrompt: { input: 6000, output: 1500, cached: 4000 },
    tokensPerAgentRun: { input: 120_000, output: 15_000, cached: 80_000 },
    defaultModelMix: {
      'claude-opus-4-7': 0.4,
      'gpt-5-5': 0.25,
      'claude-sonnet-4-6': 0.2,
      'gpt-5-3-codex': 0.15,
    },
  },
];

export function getPersona(id: PersonaId): Persona {
  const p = PERSONAS.find((x) => x.id === id);
  if (!p) throw new Error(`Unknown persona: ${id}`);
  return p;
}

/** Default split (sums to 100). */
export const DEFAULT_MIX_PERCENT: Record<PersonaId, number> = {
  light: 50,
  medium: 30,
  heavy: 15,
  power: 5,
};

/**
 * Normalize a model-mix weight map so weights sum to 1.0.
 * Weights for unknown model ids are dropped.
 */
export function normalizeModelMix(
  mix: Record<string, number>,
  knownModels: ReadonlyArray<Pick<Model, 'id'>>,
): Record<string, number> {
  const valid = Object.entries(mix).filter(([id]) =>
    knownModels.some((m) => m.id === id),
  );
  const total = valid.reduce((sum, [, w]) => sum + Math.max(0, w), 0);
  if (total <= 0) return {};
  return Object.fromEntries(valid.map(([id, w]) => [id, Math.max(0, w) / total]));
}
