/**
 * Model registry by role: deterministic offline profile for CI,
 * local Ollama profile ($0), and Gemini free-tier cloud profile ($0).
 */

export type ModelProfileName = 'local-rule' | 'ollama' | 'gemini-free';

export interface ModelConfig {
  readonly profile: ModelProfileName;
  readonly provider: 'local-deterministic' | 'ollama' | 'google-gemini';
  readonly modelId: string;
  readonly isOffline: boolean;
  readonly inputPricePer1MUsd: number;
  readonly outputPricePer1MUsd: number;
  readonly cachedInputPricePer1MUsd: number;
}

export const MODEL_REGISTRY: Record<ModelProfileName, ModelConfig> = {
  'local-rule': {
    profile: 'local-rule',
    provider: 'local-deterministic',
    modelId: 'celestia-rule-planner-v1',
    isOffline: true,
    inputPricePer1MUsd: 0,
    outputPricePer1MUsd: 0,
    cachedInputPricePer1MUsd: 0,
  },
  ollama: {
    profile: 'ollama',
    provider: 'ollama',
    modelId: process.env.OLLAMA_MODEL ?? 'qwen2.5-coder:7b',
    isOffline: true,
    inputPricePer1MUsd: 0,
    outputPricePer1MUsd: 0,
    cachedInputPricePer1MUsd: 0,
  },
  'gemini-free': {
    profile: 'gemini-free',
    provider: 'google-gemini',
    modelId: 'gemini-2.5-flash',
    isOffline: false,
    // List-price equivalents for cost estimation (actual free tier bill = $0)
    inputPricePer1MUsd: 0.15,
    outputPricePer1MUsd: 0.60,
    cachedInputPricePer1MUsd: 0.0375,
  },
};

export function getModelConfig(profile: ModelProfileName = 'local-rule'): ModelConfig {
  return MODEL_REGISTRY[profile];
}

/** Rough deterministic token estimator (~4 chars per token). */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.max(1, Math.ceil(text.length / 4));
}
