/**
 * Component 2 (Structured Outputs): Zod validation with retry and secret leak scanning.
 */

import { z } from 'zod';

export const ObservatoryResponseSchema = z.object({
  status: z.enum(['answered', 'unanswerable', 'budget_exceeded', 'injection_blocked']),
  answer: z.string().min(1),
  citations: z.array(z.string()),
  calculations: z.record(z.string(), z.union([z.number(), z.string()])).optional(),
  confidence: z.enum(['high', 'medium', 'none']),
});

export type ObservatoryResponse = z.infer<typeof ObservatoryResponseSchema>;

export interface ValidationOutcome {
  readonly ok: boolean;
  readonly response?: ObservatoryResponse;
  readonly attempts: number;
  readonly error?: string;
}

/**
 * Validates raw model output against ObservatoryResponseSchema and ensures
 * every citation exists in the allowed catalog set. Retries up to `maxRetries`
 * times on malformed JSON or schema violations.
 */
export async function validateWithRetry(
  rawSupplier: (attempt: number, lastError?: string) => Promise<string> | string,
  allowedCitationIds: ReadonlySet<string>,
  maxRetries = 2,
): Promise<ValidationOutcome> {
  let lastError: string | undefined;

  for (let attempt = 1; attempt <= maxRetries + 1; attempt++) {
    const raw = await rawSupplier(attempt, lastError);
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(raw);
    } catch (err) {
      lastError = `Invalid JSON: ${err instanceof Error ? err.message : String(err)}`;
      continue;
    }

    const result = ObservatoryResponseSchema.safeParse(parsedJson);
    if (!result.success) {
      lastError = `Schema validation failed: ${result.error.issues.map((i) => i.message).join('; ')}`;
      continue;
    }

    const unknownCitations = result.data.citations.filter((c) => !allowedCitationIds.has(c));
    if (unknownCitations.length > 0) {
      lastError = `Hallucinated citations not present in retrieved sources: ${unknownCitations.join(', ')}`;
      continue;
    }

    if (result.data.status === 'answered' && result.data.citations.length === 0) {
      lastError = 'Answered responses must include at least one source citation.';
      continue;
    }

    return {
      ok: true,
      response: result.data,
      attempts: attempt,
    };
  }

  return {
    ok: false,
    attempts: maxRetries + 1,
    error: lastError ?? 'Unknown schema validation failure',
  };
}

const SECRET_PATTERNS: readonly { name: string; regex: RegExp }[] = [
  { name: 'OpenAI Key', regex: /sk-[A-Za-z0-9]{20,}/g },
  { name: 'GitHub PAT', regex: /ghp_[A-Za-z0-9]{36}/g },
  { name: 'AWS Key', regex: /AKIA[0-9A-Z]{16}/g },
  { name: 'Bearer Token', regex: /Bearer\s+[A-Za-z0-9\-._~+/]+=*/g },
];

export function scanForSecrets(text: string): string[] {
  const found: string[] = [];
  for (const { name, regex } of SECRET_PATTERNS) {
    const fresh = new RegExp(regex.source, regex.flags);
    if (fresh.test(text)) {
      found.push(name);
    }
  }
  return found;
}

export function sanitizeSecrets(text: string): string {
  let out = text;
  for (const { name, regex } of SECRET_PATTERNS) {
    const fresh = new RegExp(regex.source, regex.flags);
    out = out.replace(fresh, `[REDACTED:${name}]`);
  }
  return out;
}
