/**
 * Component 1: Hybrid Search (RAG) over the Celestia catalog.
 * Combines BM25 lexical scoring with TF-IDF cosine similarity via
 * Reciprocal Rank Fusion (RRF), plus lightweight UA->EN astronomical mapping.
 */

import { getCatalogDocuments, type CatalogDocument } from '../catalog.js';

export interface SearchOptions {
  readonly query: string;
  readonly topK?: number;
  readonly minScore?: number;
}

export interface SearchResult {
  readonly id: string;
  readonly kind: CatalogDocument['kind'];
  readonly title: string;
  readonly snippet: string;
  readonly score: number;
  readonly citation: string;
}

const UA_TO_EN_ASTRO: Record<string, string[]> = {
  сонце: ['sun', 'sol', 'star'],
  сонці: ['sun', 'sol', 'star'],
  сонця: ['sun', 'sol', 'star'],
  меркурій: ['mercury'],
  меркурії: ['mercury'],
  венера: ['venus', 'greenhouse'],
  венері: ['venus', 'greenhouse'],
  земля: ['earth'],
  землі: ['earth'],
  марс: ['mars'],
  марсі: ['mars'],
  марсу: ['mars'],
  юпітер: ['jupiter'],
  юпітері: ['jupiter'],
  юпітера: ['jupiter'],
  сатурн: ['saturn', 'rings'],
  сатурні: ['saturn', 'rings'],
  уран: ['uranus'],
  урані: ['uranus'],
  нептун: ['neptune', 'winds'],
  нептуні: ['neptune', 'winds'],
  плутон: ['pluto', 'kuiper'],
  плутоні: ['pluto', 'kuiper'],
  проксіма: ['proxima', 'centauri'],
  траппіст: ['trappist', 'trappist-1e'],
  кеплер: ['kepler', 'kepler-452b'],
  алмаз: ['diamond', '55', 'cancri'],
  алмазів: ['diamond', '55', 'cancri'],
  залізо: ['iron', 'wasp-76b'],
  заліза: ['iron', 'wasp-76b'],
  гравітація: ['gravity', 'gravityg'],
  гравітацію: ['gravity', 'gravityg'],
  вага: ['weight', 'gravity'],
  вагу: ['weight', 'gravity'],
  стрибок: ['jump', 'gravity'],
  орбіта: ['orbit', 'orbital', 'period', 'speed'],
  орбітальна: ['orbit', 'orbital', 'speed'],
  швидкість: ['speed', 'velocity'],
  населеності: ['habitable', 'habitability', 'goldilocks'],
  населена: ['habitable', 'habitability'],
  придатна: ['habitable', 'habitability'],
  життя: ['habitable', 'habitability'],
  температура: ['temp', 'temperature'],
  туманність: ['nebula', 'carina', 'crab', 'pillars'],
  андромеда: ['andromeda', 'm31', 'galaxy'],
  андромеди: ['andromeda', 'm31', 'galaxy'],
  краб: ['crab', 'm1', 'pulsar'],
  крабоподібна: ['crab', 'm1', 'pulsar'],
  стовпи: ['pillars', 'creation', 'm16'],
  каріна: ['carina', 'ngc', '3372'],
  персеїди: ['perseid', 'meteor'],
  гемініди: ['geminids', 'meteor'],
  затемнення: ['eclipse', 'lunar'],
  місяць: ['lunar', 'moon'],
  кільця: ['rings', 'saturn'],
  метеор: ['meteor', 'shower'],
  екзопланета: ['exoplanet', 'proxima', 'trappist', 'kepler', 'wasp'],
};

export function tokenize(text: string): string[] {
  const raw = text
    .toLowerCase()
    .split(/[^a-z0-9а-яіїєґ-]+/i)
    .filter((t) => t.length >= 2);

  const expanded: string[] = [];
  for (const token of raw) {
    expanded.push(token);
    const mapped = UA_TO_EN_ASTRO[token];
    if (mapped) {
      expanded.push(...mapped);
    }
  }
  return expanded;
}

interface IndexedDoc {
  readonly doc: CatalogDocument;
  readonly tokens: string[];
  readonly tf: Map<string, number>;
}

export class HybridCatalogIndex {
  private readonly docs: IndexedDoc[];
  private readonly df: Map<string, number>;
  private readonly avgDocLen: number;

  constructor(documents: readonly CatalogDocument[] = getCatalogDocuments()) {
    this.df = new Map<string, number>();
    let totalLen = 0;

    this.docs = documents.map((doc) => {
      const tokens = tokenize(`${doc.id} ${doc.title} ${doc.searchableText}`);
      totalLen += tokens.length;
      const tf = new Map<string, number>();
      const seen = new Set<string>();
      for (const tok of tokens) {
        tf.set(tok, (tf.get(tok) ?? 0) + 1);
        if (!seen.has(tok)) {
          seen.add(tok);
          this.df.set(tok, (this.df.get(tok) ?? 0) + 1);
        }
      }
      return { doc, tokens, tf };
    });

    this.avgDocLen = this.docs.length > 0 ? totalLen / this.docs.length : 1;
  }

  private bm25Score(entry: IndexedDoc, queryTokens: readonly string[]): number {
    const k1 = 1.5;
    const b = 0.75;
    const N = this.docs.length;
    let score = 0;

    for (const q of queryTokens) {
      const freq = entry.tf.get(q) ?? 0;
      if (freq === 0) continue;
      const df = this.df.get(q) ?? 0;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      const denom = freq + k1 * (1 - b + b * (entry.tokens.length / this.avgDocLen));
      score += idf * ((freq * (k1 + 1)) / denom);
    }
    return score;
  }

  private tfidfCosine(entry: IndexedDoc, queryTokens: readonly string[]): number {
    const N = this.docs.length;
    const qTf = new Map<string, number>();
    for (const q of queryTokens) {
      qTf.set(q, (qTf.get(q) ?? 0) + 1);
    }

    let dot = 0;
    let qNormSq = 0;
    let dNormSq = 0;

    for (const [term, count] of qTf.entries()) {
      const idf = Math.log((N + 1) / ((this.df.get(term) ?? 0) + 1)) + 1;
      const qWeight = count * idf;
      qNormSq += qWeight * qWeight;
      const dCount = entry.tf.get(term) ?? 0;
      if (dCount > 0) {
        dot += qWeight * (dCount * idf);
      }
    }

    for (const [term, count] of entry.tf.entries()) {
      const idf = Math.log((N + 1) / ((this.df.get(term) ?? 0) + 1)) + 1;
      const dWeight = count * idf;
      dNormSq += dWeight * dWeight;
    }

    if (qNormSq === 0 || dNormSq === 0 || dot === 0) return 0;
    return dot / (Math.sqrt(qNormSq) * Math.sqrt(dNormSq));
  }

  search(options: SearchOptions): SearchResult[] {
    const topK = options.topK ?? 3;
    const minScore = options.minScore ?? 0.015;
    const queryTokens = tokenize(options.query);
    if (queryTokens.length === 0) return [];

    const scored = this.docs.map((entry) => ({
      entry,
      bm25: this.bm25Score(entry, queryTokens),
      cosine: this.tfidfCosine(entry, queryTokens),
    }));

    // Filter out zero-match documents before ranking
    const matched = scored.filter((s) => s.bm25 > 0 || s.cosine > 0);
    if (matched.length === 0) return [];

    const byBm25 = [...matched].sort((a, b) => b.bm25 - a.bm25);
    const byCosine = [...matched].sort((a, b) => b.cosine - a.cosine);

    const kRrf = 60;
    const fused = matched.map((item) => {
      const rankBm25 = byBm25.findIndex((x) => x.entry.doc.id === item.entry.doc.id) + 1;
      const rankCos = byCosine.findIndex((x) => x.entry.doc.id === item.entry.doc.id) + 1;
      // Combine RRF rank with normalized lexical signal so strong matches clear minScore
      const rrf = 1 / (kRrf + rankBm25) + 1 / (kRrf + rankCos);
      const signalBoost = Math.min(0.5, item.cosine * 0.5);
      const score = Number((rrf + signalBoost).toFixed(4));
      return { item, score };
    });

    return fused
      .filter((f) => f.score >= minScore)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK)
      .map(({ item, score }) => ({
        id: item.entry.doc.id,
        kind: item.entry.doc.kind,
        title: item.entry.doc.title,
        snippet: item.entry.doc.summary,
        score,
        citation: `[${item.entry.doc.id}]`,
      }));
  }
}

const defaultIndex = new HybridCatalogIndex();

export function hybridSearch(options: SearchOptions): SearchResult[] {
  return defaultIndex.search(options);
}
