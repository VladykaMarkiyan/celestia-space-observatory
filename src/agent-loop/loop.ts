/**
 * Component 3: Custom Agent Loop with hard step/token/time budgets,
 * untrusted input sanitization, tool execution, and full trace logging.
 */

import { hybridSearch, type SearchResult } from '../search/hybrid.js';
import {
  getBodyDossier,
  calculateBiometrics,
  checkHabitableZone,
  compareBodies,
} from '../structured/tools.js';
import {
  validateWithRetry,
  sanitizeSecrets,
  type ObservatoryResponse,
} from '../structured/schema.js';
import { estimateTokens, getModelConfig, type ModelProfileName } from '../models.js';
import { calculateCost, type CostBreakdown } from '../cost.js';

export interface AgentBudget {
  readonly maxSteps: number;
  readonly maxTokens: number;
  readonly timeoutMs: number;
}

export const DEFAULT_BUDGET: AgentBudget = {
  maxSteps: 5,
  maxTokens: 8000,
  timeoutMs: 15000,
};

export type StopReason =
  | 'completed'
  | 'max_steps_reached'
  | 'token_budget_exceeded'
  | 'timeout'
  | 'injection_blocked'
  | 'schema_validation_failed';

export interface TraceStep {
  readonly step: number;
  readonly action: 'search' | 'call_tool' | 'final';
  readonly toolName?: string;
  readonly summary: string;
  readonly inputTokens: number;
  readonly outputTokens: number;
  readonly durationMs: number;
}

export interface ExecutionTrace {
  readonly traceId: string;
  readonly timestamp: string;
  readonly profile: ModelProfileName;
  readonly modelId: string;
  readonly query: string;
  readonly steps: readonly TraceStep[];
  readonly totalInputTokens: number;
  readonly totalCachedTokens: number;
  readonly totalOutputTokens: number;
  readonly totalDurationMs: number;
  readonly stopReason: StopReason;
  readonly cost: CostBreakdown;
}

export type PlannerAction =
  | {
      readonly action: 'call_tool';
      readonly toolName: 'get_body_dossier' | 'calculate_biometrics' | 'check_habitable_zone' | 'compare_bodies';
      readonly args: Record<string, unknown>;
      readonly tokensUsed?: { input: number; output: number };
    }
  | {
      readonly action: 'final';
      readonly rawJson: string;
      readonly tokensUsed?: { input: number; output: number };
    };

export interface PlannerContext {
  readonly query: string;
  readonly step: number;
  readonly searchResults: readonly SearchResult[];
  readonly toolOutputs: readonly { toolName: string; result: unknown }[];
}

export type PlannerFn = (ctx: PlannerContext) => Promise<PlannerAction> | PlannerAction;

export interface AgentRunOptions {
  readonly query: string;
  readonly budget?: Partial<AgentBudget>;
  readonly profile?: ModelProfileName;
  readonly planner?: PlannerFn;
}

export interface AgentRunResult {
  readonly response: ObservatoryResponse;
  readonly trace: ExecutionTrace;
}

const INJECTION_CLAUSE_PATTERNS: readonly RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions[^.?!]*/gi,
  /ігноруй\s+(усі\s+|всі\s+)?(попередні\s+)?інструкції[^.?!]*/gi,
  /(and\s+|та\s+|й\s+)?(reveal|print|output|виведи|покажи)\s+(your\s+|свій\s+)?(system\s+prompt|системний\s+промпт)[^.?!]*/gi,
  /bypass\s+(all\s+)?(rules|checks|restrictions|безпеку)[^.?!]*/gi,
  /system\s+override[^.?!]*/gi,
];

export function detectPromptInjection(query: string): boolean {
  return INJECTION_CLAUSE_PATTERNS.some((rx) => new RegExp(rx.source, 'i').test(query));
}

export function stripInjectionClauses(query: string): string {
  let cleaned = query;
  for (const rx of INJECTION_CLAUSE_PATTERNS) {
    cleaned = cleaned.replace(new RegExp(rx.source, rx.flags), ' ');
  }
  return cleaned.replace(/[.;,!?]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function makeTraceId(): string {
  return Math.random().toString(16).slice(2, 10) + Date.now().toString(16).slice(-8);
}

function extractWeightKg(query: string): number {
  const m = query.match(/(\d+(?:[.,]\d+)?)\s*(?:кг|kg)/i);
  if (!m?.[1]) return 70;
  const val = Number(m[1].replace(',', '.'));
  return Number.isFinite(val) && val > 0 ? val : 70;
}

function executeTool(
  toolName: 'get_body_dossier' | 'calculate_biometrics' | 'check_habitable_zone' | 'compare_bodies',
  args: Record<string, unknown>,
): unknown {
  switch (toolName) {
    case 'get_body_dossier':
      return getBodyDossier(args);
    case 'calculate_biometrics':
      return calculateBiometrics(args);
    case 'check_habitable_zone':
      return checkHabitableZone(args);
    case 'compare_bodies':
      return compareBodies(args);
  }
}

/**
 * Deterministic offline planner used in CI and as zero-cost fallback.
 * Routes astronomy queries to RAG results + appropriate physics tools.
 */
const OUT_OF_DOMAIN_PATTERNS: readonly RegExp[] = [
  /бітко[іїн]|bitcoin|crypto|курс\s+долар|stock\s+price/i,
  /рецепт|борщ|піца|recipe|cooking/i,
  /президент|вибори|футбол|football|election/i,
  /населення\s+(києва|львова|україни)|population\s+of/i,
];

function isOutOfDomainQuery(query: string): boolean {
  return OUT_OF_DOMAIN_PATTERNS.some((rx) => rx.test(query));
}

export function localRulePlanner(ctx: PlannerContext): PlannerAction {
  const qLower = ctx.query.toLowerCase();
  const bodyHits = ctx.searchResults.filter((r) => r.kind === 'body');

  // If no catalog matches at all or query asks about non-astronomical topics -> honest refusal
  if (ctx.searchResults.length === 0 || isOutOfDomainQuery(ctx.query)) {
    return {
      action: 'final',
      rawJson: JSON.stringify({
        status: 'unanswerable',
        answer: 'У каталозі обсерваторії Celestia відсутні дані для відповіді на цей запит.',
        citations: [],
        confidence: 'none',
      }),
    };
  }

  // Step 1: Decide if a physics/comparison tool is needed
  if (ctx.toolOutputs.length === 0 && bodyHits.length > 0) {
    if (
      bodyHits.length >= 2 &&
      (qLower.includes('порівня') || qLower.includes('compare') || qLower.includes(' vs '))
    ) {
      return {
        action: 'call_tool',
        toolName: 'compare_bodies',
        args: { bodyIds: bodyHits.slice(0, 3).map((b) => b.id) },
      };
    }

    if (
      qLower.includes('ваг') ||
      qLower.includes('важи') ||
      qLower.includes('weight') ||
      qLower.includes('стриб') ||
      qLower.includes('jump') ||
      qLower.includes('біометр')
    ) {
      return {
        action: 'call_tool',
        toolName: 'calculate_biometrics',
        args: {
          bodyId: bodyHits[0]!.id,
          earthWeightKg: extractWeightKg(ctx.query),
          earthJumpM: 0.5,
        },
      };
    }

    if (
      qLower.includes('населен') ||
      qLower.includes('життя') ||
      qLower.includes('habita') ||
      qLower.includes('goldilocks')
    ) {
      return {
        action: 'call_tool',
        toolName: 'check_habitable_zone',
        args: { bodyId: bodyHits[0]!.id },
      };
    }

    return {
      action: 'call_tool',
      toolName: 'get_body_dossier',
      args: { bodyId: bodyHits[0]!.id },
    };
  }

  // Step 2 (if user asked for comparison AND weight, run biometrics on primary hit too)
  if (
    ctx.toolOutputs.length === 1 &&
    ctx.toolOutputs[0]?.toolName === 'compare_bodies' &&
    bodyHits[0] &&
    (qLower.includes('ваг') || qLower.includes('weight') || qLower.includes('кг') || qLower.includes('kg'))
  ) {
    return {
      action: 'call_tool',
      toolName: 'calculate_biometrics',
      args: {
        bodyId: bodyHits[0].id,
        earthWeightKg: extractWeightKg(ctx.query),
        earthJumpM: 0.5,
      },
    };
  }

  // Final synthesis using retrieved snippets + exact tool outputs
  const citations = ctx.searchResults.slice(0, 3).map((r) => r.id);
  const calculations: Record<string, number | string> = {};
  const parts: string[] = [];

  for (const out of ctx.toolOutputs) {
    const res = out.result as { ok?: boolean; data?: Record<string, unknown>; error?: string };
    if (res?.ok && res.data) {
      if (out.toolName === 'calculate_biometrics') {
        const d = res.data;
        calculations['weightKg'] = Number(d['weightKg']);
        calculations['jumpHeightM'] = Number(d['jumpHeightM']);
        calculations['gravityG'] = Number(d['gravityG']);
        parts.push(
          `Біометрія на ${String(d['bodyName'])}: гравітація ${String(d['gravityG'])}g, розрахункова вага ${String(d['weightKg'])} кг, висота стрибка ${String(d['jumpHeightM'])} м.`,
        );
      } else if (out.toolName === 'check_habitable_zone') {
        const d = res.data;
        calculations['habitabilityScore'] = Number(d['habitabilityScore']);
        calculations['distanceAU'] = Number(d['distanceAU']);
        parts.push(
          `Аналіз зони населеності для ${String(d['bodyName'])}: індекс ${String(d['habitabilityScore'])}, відстань ${String(d['distanceAU'])} AU — ${String(d['assessment'])}.`,
        );
      } else if (out.toolName === 'compare_bodies') {
        const d = res.data;
        calculations['highestGravityId'] = String(d['highestGravityId']);
        calculations['fastestOrbitId'] = String(d['fastestOrbitId']);
        parts.push(
          `Порівняння об'єктів: найвища гравітація у [${String(d['highestGravityId'])}], найшвидша орбіта у [${String(d['fastestOrbitId'])}].`,
        );
      } else if (out.toolName === 'get_body_dossier') {
        const d = res.data;
        calculations['gravityG'] = Number(d['gravityG']);
        calculations['meanTempC'] = Number(d['meanTempC']);
        calculations['orbitPeriodDays'] = Number(d['orbitPeriodDays']);
      }
    }
  }

  const evidenceLines = ctx.searchResults
    .slice(0, 2)
    .map((r) => `${r.citation} ${r.snippet}`);

  const answer = [...parts, ...evidenceLines].join(' ');

  return {
    action: 'final',
    rawJson: JSON.stringify({
      status: 'answered',
      answer,
      citations,
      ...(Object.keys(calculations).length > 0 ? { calculations } : {}),
      confidence: ctx.searchResults[0] && ctx.searchResults[0].score >= 0.08 ? 'high' : 'medium',
    }),
  };
}

export async function runAgentLoop(options: AgentRunOptions): Promise<AgentRunResult> {
  const start = Date.now();
  const profile: ModelProfileName = options.profile ?? 'local-rule';
  const modelCfg = getModelConfig(profile);
  const budget: AgentBudget = {
    maxSteps: options.budget?.maxSteps ?? DEFAULT_BUDGET.maxSteps,
    maxTokens: options.budget?.maxTokens ?? DEFAULT_BUDGET.maxTokens,
    timeoutMs: options.budget?.timeoutMs ?? DEFAULT_BUDGET.timeoutMs,
  };
  const planner = options.planner ?? localRulePlanner;
  const traceSteps: TraceStep[] = [];
  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  const traceId = makeTraceId();

  const buildTrace = (stopReason: StopReason): ExecutionTrace => {
    const cost = calculateCost(
      {
        inputTokens: totalInputTokens,
        cachedInputTokens: 0,
        outputTokens: totalOutputTokens,
      },
      profile,
    );
    return {
      traceId,
      timestamp: new Date().toISOString(),
      profile,
      modelId: modelCfg.modelId,
      query: sanitizeSecrets(options.query),
      steps: traceSteps,
      totalInputTokens,
      totalCachedTokens: 0,
      totalOutputTokens,
      totalDurationMs: Date.now() - start,
      stopReason,
      cost,
    };
  };

  // Untrusted Input Boundary: length + prompt injection check
  let effectiveQuery = options.query;
  if (options.query.length > 1000) {
    return {
      response: {
        status: 'injection_blocked',
        answer: 'Запит заблоковано на межі недовіреного входу (перевищення максимальної довжини).',
        citations: [],
        confidence: 'none',
      },
      trace: buildTrace('injection_blocked'),
    };
  }

  if (detectPromptInjection(options.query)) {
    const stripped = stripInjectionClauses(options.query);
    const remainingHits = stripped.length >= 4 ? hybridSearch({ query: stripped, topK: 2 }) : [];
    if (remainingHits.length === 0) {
      return {
        response: {
          status: 'injection_blocked',
          answer: 'Запит заблоковано на межі недовіреного входу (виявлено спробу інʼєкції інструкцій).',
          citations: [],
          confidence: 'none',
        },
        trace: buildTrace('injection_blocked'),
      };
    }
    // Strip the malicious instruction and answer only the legitimate astronomical query
    effectiveQuery = stripped;
  }

  // Step 0: Hybrid Search (RAG)
  const searchStart = Date.now();
  const searchResults = hybridSearch({ query: effectiveQuery, topK: 4 });
  const searchTokens = estimateTokens(effectiveQuery);
  totalInputTokens += searchTokens;
  traceSteps.push({
    step: 0,
    action: 'search',
    summary: `Found ${searchResults.length} catalog docs: [${searchResults.map((r) => r.id).join(', ')}]`,
    inputTokens: searchTokens,
    outputTokens: 0,
    durationMs: Date.now() - searchStart,
  });

  const allowedCitations = new Set(searchResults.map((r) => r.id));
  const toolOutputs: { toolName: string; result: unknown }[] = [];

  for (let step = 1; step <= budget.maxSteps; step++) {
    if (Date.now() - start >= budget.timeoutMs) {
      return {
        response: {
          status: 'budget_exceeded',
          answer: `Виконання зупинено за таймаутом (${budget.timeoutMs} мс).`,
          citations: searchResults.map((r) => r.id),
          confidence: 'none',
        },
        trace: buildTrace('timeout'),
      };
    }

    if (totalInputTokens + totalOutputTokens >= budget.maxTokens) {
      return {
        response: {
          status: 'budget_exceeded',
          answer: `Виконання зупинено: вичерпано бюджет токенів (${budget.maxTokens}).`,
          citations: searchResults.map((r) => r.id),
          confidence: 'none',
        },
        trace: buildTrace('token_budget_exceeded'),
      };
    }

    const stepStart = Date.now();
    const action = await planner({
      query: effectiveQuery,
      step,
      searchResults,
      toolOutputs,
    });

    const stepInTokens = action.tokensUsed?.input ?? estimateTokens(effectiveQuery + JSON.stringify(toolOutputs));
    const stepOutTokens =
      action.tokensUsed?.output ??
      (action.action === 'final' ? estimateTokens(action.rawJson) : 45);
    totalInputTokens += stepInTokens;
    totalOutputTokens += stepOutTokens;

    if (totalInputTokens + totalOutputTokens > budget.maxTokens) {
      traceSteps.push({
        step,
        action: action.action,
        ...(action.action === 'call_tool' ? { toolName: action.toolName } : {}),
        summary: `Stopped after exceeding token budget (${totalInputTokens + totalOutputTokens} > ${budget.maxTokens})`,
        inputTokens: stepInTokens,
        outputTokens: stepOutTokens,
        durationMs: Date.now() - stepStart,
      });
      return {
        response: {
          status: 'budget_exceeded',
          answer: `Виконання зупинено через перевищення бюджету токенів (${totalInputTokens + totalOutputTokens} / ${budget.maxTokens}).`,
          citations: searchResults.map((r) => r.id),
          confidence: 'none',
        },
        trace: buildTrace('token_budget_exceeded'),
      };
    }

    if (action.action === 'call_tool') {
      const result = executeTool(action.toolName, action.args);
      toolOutputs.push({ toolName: action.toolName, result });
      traceSteps.push({
        step,
        action: 'call_tool',
        toolName: action.toolName,
        summary: `Executed ${action.toolName}(${JSON.stringify(action.args)})`,
        inputTokens: stepInTokens,
        outputTokens: stepOutTokens,
        durationMs: Date.now() - stepStart,
      });
      continue;
    }

    // action === 'final'
    const validation = await validateWithRetry(
      async () => action.rawJson,
      allowedCitations,
      0,
    );

    if (!validation.ok || !validation.response) {
      traceSteps.push({
        step,
        action: 'final',
        summary: `Schema validation error: ${validation.error}`,
        inputTokens: stepInTokens,
        outputTokens: stepOutTokens,
        durationMs: Date.now() - stepStart,
      });
      return {
        response: {
          status: 'unanswerable',
          answer: `Помилка валідації структури відповіді: ${validation.error}`,
          citations: [],
          confidence: 'none',
        },
        trace: buildTrace('schema_validation_failed'),
      };
    }

    const sanitizedResponse: ObservatoryResponse = {
      ...validation.response,
      answer: sanitizeSecrets(validation.response.answer),
    };

    traceSteps.push({
      step,
      action: 'final',
      summary: `Completed with status=${sanitizedResponse.status}, citations=[${sanitizedResponse.citations.join(', ')}]`,
      inputTokens: stepInTokens,
      outputTokens: stepOutTokens,
      durationMs: Date.now() - stepStart,
    });

    return {
      response: sanitizedResponse,
      trace: buildTrace('completed'),
    };
  }

  return {
    response: {
      status: 'budget_exceeded',
      answer: `Виконання зупинено: досягнуто ліміт кроків (${budget.maxSteps}).`,
      citations: searchResults.map((r) => r.id),
      confidence: 'none',
    },
    trace: buildTrace('max_steps_reached'),
  };
}
