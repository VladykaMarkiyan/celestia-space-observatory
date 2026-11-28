import { describe, it, expect } from 'vitest';
import { getCatalogDocuments, findBodyById } from '../src/catalog.js';
import { runBaselineQuery } from '../src/baseline.js';
import { calculateCost } from '../src/cost.js';

describe('Catalog, Baseline, and Cost foundation', () => {
  it('loads all 24 Celestia catalog documents', () => {
    const docs = getCatalogDocuments();
    expect(docs).toHaveLength(24);
    expect(findBodyById('mars')?.gravityG).toBe(0.38);
    expect(findBodyById('trappist-1e')?.habitabilityScore).toBeGreaterThan(0.8);
  });

  it('baseline finds exact English keywords but misses Ukrainian or calculated queries', () => {
    const hit = runBaselineQuery('Mars gravity');
    expect(hit.found).toBe(true);
    expect(hit.matchedIds).toContain('mars');

    const missUk = runBaselineQuery('планета з алмазів');
    expect(missUk.found).toBe(false);
  });

  it('calculates $0 billed cost for free/local profiles and non-zero list estimate for gemini-free', () => {
    const localCost = calculateCost(
      { inputTokens: 1000, cachedInputTokens: 0, outputTokens: 500 },
      'local-rule',
    );
    expect(localCost.actualBilledUsd).toBe(0);
    expect(localCost.listPriceUsd).toBe(0);

    const cloudEstimate = calculateCost(
      { inputTokens: 1000, cachedInputTokens: 200, outputTokens: 500 },
      'gemini-free',
    );
    expect(cloudEstimate.actualBilledUsd).toBe(0);
    expect(cloudEstimate.listPriceUsd).toBeGreaterThan(0);
  });
});
