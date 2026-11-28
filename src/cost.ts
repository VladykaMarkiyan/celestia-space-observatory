/**
 * Token and USD cost accounting across model profiles.
 */

import { getModelConfig, type ModelProfileName } from './models.js';

export interface TokenUsage {
  readonly inputTokens: number;
  readonly cachedInputTokens: number;
  readonly outputTokens: number;
}

export interface CostBreakdown {
  readonly profile: ModelProfileName;
  readonly totalTokens: number;
  readonly listPriceUsd: number;
  readonly actualBilledUsd: number;
}

export function calculateCost(usage: TokenUsage, profile: ModelProfileName): CostBreakdown {
  const cfg = getModelConfig(profile);
  const nonCachedInput = Math.max(0, usage.inputTokens - usage.cachedInputTokens);

  const listPriceUsd =
    (nonCachedInput / 1_000_000) * cfg.inputPricePer1MUsd +
    (usage.cachedInputTokens / 1_000_000) * cfg.cachedInputPricePer1MUsd +
    (usage.outputTokens / 1_000_000) * cfg.outputPricePer1MUsd;

  return {
    profile,
    totalTokens: usage.inputTokens + usage.outputTokens,
    listPriceUsd: Number(listPriceUsd.toFixed(8)),
    actualBilledUsd: 0, // Free tier / local execution path
  };
}
