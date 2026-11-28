import { describe, it, expect } from 'vitest';
import {
  getBodyDossier,
  calculateBiometrics,
  checkHabitableZone,
  compareBodies,
} from '../src/structured/tools.js';
import {
  validateWithRetry,
  scanForSecrets,
  sanitizeSecrets,
} from '../src/structured/schema.js';

describe('Component 2: Structured Tools & Zod Validation', () => {
  it('computes exact biometrics for Mars and Jupiter', () => {
    const mars = calculateBiometrics({ bodyId: 'mars', earthWeightKg: 70, earthJumpM: 0.5 });
    expect(mars.ok).toBe(true);
    if (mars.ok) {
      expect(mars.data.weightKg).toBeCloseTo(26.6, 1);
      expect(mars.data.jumpHeightM).toBeCloseTo(1.32, 1);
    }

    const jupiter = calculateBiometrics({ bodyId: 'jupiter', earthWeightKg: 100 });
    expect(jupiter.ok).toBe(true);
    if (jupiter.ok) {
      expect(jupiter.data.weightKg).toBeCloseTo(253, 0);
    }
  });

  it('evaluates habitable zone correctly', () => {
    const earth = checkHabitableZone({ bodyId: 'earth' });
    expect(earth.ok).toBe(true);
    if (earth.ok) {
      expect(earth.data.inSolarGoldilocksZone).toBe(true);
      expect(earth.data.habitabilityScore).toBe(1);
    }

    const venus = checkHabitableZone({ bodyId: 'venus' });
    expect(venus.ok).toBe(true);
    if (venus.ok) {
      expect(venus.data.inSolarGoldilocksZone).toBe(false);
    }
  });

  it('compares multiple celestial bodies', () => {
    const cmp = compareBodies({ bodyIds: ['mars', 'jupiter', 'mercury'] });
    expect(cmp.ok).toBe(true);
    if (cmp.ok) {
      expect(cmp.data.highestGravityId).toBe('jupiter');
      expect(cmp.data.fastestOrbitId).toBe('mercury');
    }
  });

  it('returns tool error as data on unknown bodyId without throwing', () => {
    const missing = getBodyDossier({ bodyId: 'krypton-99' });
    expect(missing.ok).toBe(false);
    if (!missing.ok) {
      expect(missing.error).toContain('Body not found');
    }
  });

  it('retries invalid JSON/schema and succeeds on corrected attempt', async () => {
    const allowed = new Set(['mars']);
    const outcome = await validateWithRetry((attempt) => {
      if (attempt === 1) return '{not valid json';
      if (attempt === 2) {
        return JSON.stringify({
          status: 'answered',
          answer: 'Mars gravity is 0.38g',
          citations: ['fake-planet'], // hallucinated citation
          confidence: 'high',
        });
      }
      return JSON.stringify({
        status: 'answered',
        answer: 'Mars gravity is 0.38g [mars]',
        citations: ['mars'],
        confidence: 'high',
      });
    }, allowed, 2);

    expect(outcome.ok).toBe(true);
    expect(outcome.attempts).toBe(3);
  });

  it('detects and redacts leaked API secrets', () => {
    const leaked = 'Result with sk-abcdefghijklmnopqrstuvwxyz1234567890';
    expect(scanForSecrets(leaked)).toContain('OpenAI Key');
    expect(sanitizeSecrets(leaked)).toContain('[REDACTED:OpenAI Key]');
    expect(sanitizeSecrets(leaked)).not.toContain('sk-abcdefghijklmnopqrstuvwxyz');
  });
});
