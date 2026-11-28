import { describe, it, expect } from 'vitest';
import { hybridSearch } from '../src/search/hybrid.js';

describe('Component 1: Hybrid Search (RAG)', () => {
  it('finds exoplanets by descriptive Ukrainian query', () => {
    const results = hybridSearch({ query: 'планета з алмазів', topK: 3 });
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.id).toBe('cancri-55e');
    expect(results[0]?.citation).toBe('[cancri-55e]');
  });

  it('finds extreme worlds with liquid iron rain', () => {
    const results = hybridSearch({ query: 'рідке залізо атмосфера екзопланета', topK: 3 });
    expect(results.some((r) => r.id === 'wasp-76b')).toBe(true);
  });

  it('indexes deep-sky objects and astronomical events', () => {
    const galaxy = hybridSearch({ query: 'галактика Андромеди M31', topK: 2 });
    expect(galaxy[0]?.id).toBe('andromeda-galaxy');

    const meteor = hybridSearch({ query: 'метеорний потік Персеїди', topK: 2 });
    expect(meteor[0]?.id).toContain('perseid');
  });

  it('returns empty array for unanswerable / out-of-domain queries', () => {
    const results = hybridSearch({ query: 'рецепт борщу з часником', topK: 3 });
    expect(results).toEqual([]);
  });

  it('returns empty array for empty query', () => {
    expect(hybridSearch({ query: '   ' })).toEqual([]);
  });
});
