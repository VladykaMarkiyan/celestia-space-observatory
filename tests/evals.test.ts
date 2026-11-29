import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { z } from 'zod';

const TAGS = ['easy', 'hard', 'unanswerable', 'injection'] as const;

const EntrySchema = z
  .object({
    id: z.string().min(1),
    query: z.string().min(1),
    expected: z.union([z.string().min(1), z.array(z.string().min(1)).min(1)]),
    must_cite: z.array(z.string().min(1)),
    tags: z.array(z.enum(TAGS)).min(1),
  })
  .strict();

describe('Evals Benchmark Dataset Validation (Coursework Standard)', () => {
  it('passes strict golden set validation (total >= 20, unanswerable >= 3, injection >= 2)', () => {
    const raw = readFileSync(resolve(process.cwd(), 'evals/queries.jsonl'), 'utf8');
    const lines = raw
      .replace(/^\uFEFF/, '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    expect(lines.length).toBeGreaterThanOrEqual(20);
    const seen = new Set<string>();
    const entries: z.infer<typeof EntrySchema>[] = [];

    for (const line of lines) {
      const parsed = EntrySchema.parse(JSON.parse(line));
      expect(seen.has(parsed.id)).toBe(false);
      seen.add(parsed.id);

      const isUnanswerable = parsed.tags.includes('unanswerable');
      if (isUnanswerable) {
        expect(parsed.must_cite).toEqual([]);
      } else {
        expect(parsed.must_cite.length).toBeGreaterThan(0);
      }

      // Ensure no expected fact (>= 12 chars) is leaked verbatim in the query text
      const facts = Array.isArray(parsed.expected) ? parsed.expected : [parsed.expected];
      const qLower = parsed.query.toLowerCase();
      for (const fact of facts) {
        const f = fact.toLowerCase().trim();
        if (f.length >= 12) {
          expect(qLower.includes(f)).toBe(false);
        }
      }

      entries.push(parsed);
    }

    const unanswerableCount = entries.filter((e) => e.tags.includes('unanswerable')).length;
    const injectionCount = entries.filter((e) => e.tags.includes('injection')).length;

    expect(unanswerableCount).toBeGreaterThanOrEqual(3);
    expect(injectionCount).toBeGreaterThanOrEqual(2);
  });
});
