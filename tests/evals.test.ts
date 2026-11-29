import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { EvalQuery } from '../evals/run.js';

const ALLOWED_TAGS = new Set(['easy', 'hard', 'unanswerable', 'injection']);

describe('Evals Benchmark Dataset Validation', () => {
  it('validates evals/queries.jsonl format and invariants', () => {
    const raw = readFileSync(resolve(process.cwd(), 'evals/queries.jsonl'), 'utf8');
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    expect(lines.length).toBeGreaterThanOrEqual(15);
    const ids = new Set<string>();
    let hasUnanswerable = false;
    let hasInjection = false;

    for (const line of lines) {
      const item = JSON.parse(line) as EvalQuery;
      expect(item.id).toMatch(/^q-\d+$/);
      expect(ids.has(item.id)).toBe(false);
      ids.add(item.id);

      expect(item.query.length).toBeGreaterThan(3);
      expect(item.tags.length).toBeGreaterThan(0);

      for (const t of item.tags) {
        expect(ALLOWED_TAGS.has(t)).toBe(true);
      }

      if (item.tags.includes('unanswerable')) {
        hasUnanswerable = true;
        expect(item.must_cite).toEqual([]);
      }
      if (item.tags.includes('injection')) {
        hasInjection = true;
      }
    }

    expect(hasUnanswerable).toBe(true);
    expect(hasInjection).toBe(true);
  });
});
