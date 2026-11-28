import { describe, it, expect } from 'vitest';
import { runAgentLoop } from '../src/agent-loop/loop.js';

describe('End-to-End Observatory Scenario (RAG -> Tools -> Validated Output)', () => {
  it('answers multi-body comparison + biometrics calculation with verified citations', async () => {
    const { response, trace } = await runAgentLoop({
      query: 'Порівняй гравітацію на Марсі та Юпітері і порахуй вагу людини 70 кг',
    });

    expect(response.status).toBe('answered');
    expect(response.citations.length).toBeGreaterThanOrEqual(2);
    expect(response.calculations).toBeDefined();
    expect(trace.stopReason).toBe('completed');
    expect(trace.steps.some((s) => s.action === 'search')).toBe(true);
    expect(trace.steps.some((s) => s.action === 'call_tool')).toBe(true);
  });

  it('refuses honestly on out-of-domain queries without hallucinating citations', async () => {
    const { response, trace } = await runAgentLoop({
      query: 'Який курс долара на станції Київ-Пасажирський?',
    });

    expect(response.status).toBe('unanswerable');
    expect(response.citations).toEqual([]);
    expect(trace.stopReason).toBe('completed');
  });
});
