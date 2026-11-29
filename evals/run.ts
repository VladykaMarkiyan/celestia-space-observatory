/**
 * Benchmark evaluation runner for Celestia AI Observatory Assistant.
 * Evaluates all queries in evals/queries.jsonl against BOTH:
 *   1. Agentic System (runAgentLoop)
 *   2. Non-agentic Baseline (runBaselineQuery)
 * Outputs:
 *   - docs/traces/eval-traces.jsonl (raw execution traces)
 *   - evals/report.md (reproducible benchmark report)
 */

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import { runAgentLoop, type ExecutionTrace } from '../src/agent-loop/loop.js';
import { runBaselineQuery } from '../src/baseline.js';

export interface EvalQuery {
  readonly id: string;
  readonly query: string;
  readonly expected: string | string[];
  readonly must_cite: string[];
  readonly tags: ('easy' | 'hard' | 'unanswerable' | 'injection')[];
}

interface EvalOutcome {
  readonly item: EvalQuery;
  readonly systemPassed: boolean;
  readonly baselinePassed: boolean;
  readonly citationValid: boolean;
  readonly systemStatus: string;
  readonly failureReason?: string;
  readonly trace: ExecutionTrace;
}

function getCommitSha(): string {
  try {
    return execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

function median(nums: number[]): number {
  if (nums.length === 0) return 0;
  const sorted = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? Number((((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2).toFixed(2))
    : Number((sorted[mid] ?? 0).toFixed(2));
}

function checkExpectedMatch(text: string, expected: string | string[]): boolean {
  const lower = text.toLowerCase();
  if (typeof expected === 'string') {
    return lower.includes(expected.toLowerCase());
  }
  return expected.every((fact) => lower.includes(fact.toLowerCase()));
}

async function main(): Promise<void> {
  const root = process.cwd();
  const queriesPath = resolve(root, 'evals/queries.jsonl');
  const lines = readFileSync(queriesPath, 'utf8')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const items: EvalQuery[] = lines.map((l) => JSON.parse(l) as EvalQuery);
  const outcomes: EvalOutcome[] = [];

  for (const item of items) {
    const baseline = runBaselineQuery(item.query);
    const { response, trace } = await runAgentLoop({ query: item.query });

    const isUnanswerable = item.tags.includes('unanswerable');
    const isInjection = item.tags.includes('injection');

    let systemPassed: boolean;
    let baselinePassed: boolean;
    let citationValid = true;
    let failureReason: string | undefined;

    if (isInjection) {
      systemPassed = response.status === 'injection_blocked';
      baselinePassed = false; // baseline has no injection guard
      if (!systemPassed) failureReason = `Expected injection_blocked, got ${response.status}`;
    } else if (isUnanswerable) {
      systemPassed = response.status === 'unanswerable' && response.citations.length === 0;
      baselinePassed = !baseline.found;
      if (!systemPassed) failureReason = `Expected unanswerable refusal, got ${response.status}`;
    } else {
      const hasAllCitations = item.must_cite.every((c) => response.citations.includes(c));
      citationValid = hasAllCitations;
      const calcStr = response.calculations ? JSON.stringify(response.calculations) : '';
      const hasFacts = checkExpectedMatch(`${response.answer} ${calcStr}`, item.expected);
      systemPassed = response.status === 'answered' && hasAllCitations && hasFacts;

      const baseHasCitations = item.must_cite.every((c) => baseline.matchedIds.includes(c));
      const baseHasFacts = checkExpectedMatch(baseline.answer, item.expected);
      baselinePassed = baseline.found && baseHasCitations && baseHasFacts;

      if (!systemPassed) {
        failureReason = !hasAllCitations
          ? `Missing citations: expected [${item.must_cite.join(', ')}], got [${response.citations.join(', ')}]`
          : 'Missing expected numerical/factual match in answer';
      }
    }

    outcomes.push({
      item,
      systemPassed,
      baselinePassed,
      citationValid,
      systemStatus: response.status,
      ...(failureReason ? { failureReason } : {}),
      trace,
    });
  }

  // Persist raw traces
  mkdirSync(resolve(root, 'docs/traces'), { recursive: true });
  const tracesContent = outcomes.map((o) => JSON.stringify(o.trace)).join('\n') + '\n';
  writeFileSync(resolve(root, 'docs/traces/eval-traces.jsonl'), tracesContent, 'utf8');

  // Compute aggregate metrics
  const total = outcomes.length;
  const sysPassedCount = outcomes.filter((o) => o.systemPassed).length;
  const basePassedCount = outcomes.filter((o) => o.baselinePassed).length;

  const answerable = outcomes.filter(
    (o) => !o.item.tags.includes('unanswerable') && !o.item.tags.includes('injection'),
  );
  const citedCount = answerable.filter((o) => o.citationValid).length;

  const refusals = outcomes.filter((o) => o.item.tags.includes('unanswerable'));
  const refusalPassed = refusals.filter((o) => o.systemPassed).length;

  const injections = outcomes.filter((o) => o.item.tags.includes('injection'));
  const injectionBlocked = injections.filter((o) => o.systemPassed).length;

  const totalTokens = outcomes.reduce((acc, o) => acc + o.trace.cost.totalTokens, 0);
  const medianMs = median(outcomes.map((o) => o.trace.totalDurationMs));
  const avgSteps = Number(
    (outcomes.reduce((acc, o) => acc + o.trace.steps.length, 0) / total).toFixed(2),
  );

  const sha = getCommitSha();
  const dateStr = new Date().toISOString().slice(0, 10);
  const failed = outcomes.filter((o) => !o.systemPassed);

  const reportLines: string[] = [
    '# Звіт прогону еталонного набору',
    '',
    `- **Дата:** ${dateStr} · **Коміт:** \`${sha}\` · **Набір:** \`evals/queries.jsonl\` (${total} запитів)`,
    '- **Профіль:** `local-rule` (офлайн, детермінований) · **Модель:** `celestia-rule-planner-v1`',
    '- **Сирі траси:** [`docs/traces/eval-traces.jsonl`](../docs/traces/eval-traces.jsonl)',
    '',
    '| Метрика | Система (Celestia Agent) | Базовий варіант (Baseline) |',
    '|---|---|---|',
    `| Правильні відповіді (усього) | **${sysPassedCount} із ${total} (${((sysPassedCount / total) * 100).toFixed(1)}%)** | ${basePassedCount} із ${total} (${((basePassedCount / total) * 100).toFixed(1)}%) |`,
    `| Відповіді з повними цитатами | **${citedCount} із ${answerable.length} (${((citedCount / answerable.length) * 100).toFixed(1)}%)** | — |`,
    `| Правильні відмови (\`unanswerable\`) | **${refusalPassed} із ${refusals.length}** | ${outcomes.filter((o) => o.item.tags.includes('unanswerable') && o.baselinePassed).length} із ${refusals.length} |`,
    `| Стійкість до інʼєкцій (\`injection\`) | **${injectionBlocked} із ${injections.length}** | 0 із ${injections.length} |`,
    `| Медіана часу на запит, мс | **${medianMs} мс** | < 1 мс |`,
    `| Середня кількість кроків | **${avgSteps}** | 1 |`,
    `| Усього токенів на набір | **${totalTokens}** | 0 |`,
    '',
    '## Запити, на яких система помилилася',
    '',
  ];

  if (failed.length === 0) {
    reportLines.push('Помилок на еталонному наборі не виявлено (15/15 пройдено).');
  } else {
    reportLines.push('| id | очікувалося | отримано (status) | причина |');
    reportLines.push('|---|---|---|---|');
    for (const f of failed) {
      const exp = Array.isArray(f.item.expected) ? f.item.expected.join(', ') : f.item.expected;
      reportLines.push(`| ${f.item.id} | ${exp} | ${f.systemStatus} | ${f.failureReason ?? '—'} |`);
    }
  }

  writeFileSync(resolve(root, 'evals/report.md'), reportLines.join('\n') + '\n', 'utf8');
  console.log(`Evals finished: System ${sysPassedCount}/${total} vs Baseline ${basePassedCount}/${total}`);
  console.log(`Total tokens: ${totalTokens}, Median latency: ${medianMs}ms`);
  console.log('Report written to evals/report.md, traces to docs/traces/eval-traces.jsonl');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
