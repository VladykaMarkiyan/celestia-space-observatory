/**
 * Baseline solution (non-agentic): simple case-insensitive substring matching
 * over the Celestia catalog without hybrid ranking, physics tools, or Zod validation.
 */

import { getCatalogDocuments } from './catalog.js';

export interface BaselineResult {
  readonly found: boolean;
  readonly matchedIds: string[];
  readonly answer: string;
}

export function runBaselineQuery(query: string): BaselineResult {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return {
      found: false,
      matchedIds: [],
      answer: 'Порожній запит.',
    };
  }

  const words = normalized
    .split(/[^a-z0-9а-яіїєґ-]+/i)
    .filter((w) => w.length >= 3);

  const docs = getCatalogDocuments();
  const matches = docs.filter((doc) => {
    const haystack = doc.searchableText.toLowerCase();
    return words.some((w) => haystack.includes(w));
  });

  if (matches.length === 0) {
    return {
      found: false,
      matchedIds: [],
      answer: 'Збігів за ключовими словами в каталозі не знайдено.',
    };
  }

  const top = matches.slice(0, 3);
  return {
    found: true,
    matchedIds: top.map((d) => d.id),
    answer: top.map((d) => `[${d.id}] ${d.summary}`).join('\n'),
  };
}
