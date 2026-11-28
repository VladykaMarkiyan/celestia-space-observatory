/**
 * Component 2 (Tools): Deterministic astrophysics & observatory tools.
 * Errors are returned as structured data ({ ok: false, error }) rather than thrown.
 */

import { z } from 'zod';
import { findBodyById, type CelestialBody } from '../catalog.js';

export type ToolResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: string };

export const GetDossierArgsSchema = z.object({
  bodyId: z.string().min(1),
});

export const BiometricsArgsSchema = z.object({
  bodyId: z.string().min(1),
  earthWeightKg: z.number().positive().max(10000),
  earthJumpM: z.number().positive().max(10).default(0.5),
});

export const HabitableZoneArgsSchema = z.object({
  bodyId: z.string().min(1),
});

export const CompareBodiesArgsSchema = z.object({
  bodyIds: z.array(z.string().min(1)).min(2).max(5),
});

export interface BodyDossier {
  readonly id: string;
  readonly name: string;
  readonly badge: string;
  readonly distanceAU: number;
  readonly orbitPeriodDays: number;
  readonly orbitSpeedKmS: number;
  readonly gravityG: number;
  readonly meanTempC: number;
  readonly habitabilityScore: number;
  readonly moonsCount: number;
}

export interface BiometricsResult {
  readonly bodyId: string;
  readonly bodyName: string;
  readonly gravityG: number;
  readonly weightKg: number;
  readonly jumpHeightM: number;
  readonly ageInLocalYears: number | null;
}

export interface HabitableZoneResult {
  readonly bodyId: string;
  readonly bodyName: string;
  readonly distanceAU: number;
  readonly inSolarGoldilocksZone: boolean;
  readonly habitabilityScore: number;
  readonly assessment: string;
}

export interface CompareBodiesResult {
  readonly bodies: readonly BodyDossier[];
  readonly highestGravityId: string;
  readonly fastestOrbitId: string;
  readonly warmestId: string;
}

function toDossier(b: CelestialBody): BodyDossier {
  return {
    id: b.id,
    name: b.name,
    badge: b.badge,
    distanceAU: b.distanceAU,
    orbitPeriodDays: b.orbitPeriodDays,
    orbitSpeedKmS: b.orbitSpeedKmS,
    gravityG: b.gravityG,
    meanTempC: b.meanTempC,
    habitabilityScore: b.habitabilityScore,
    moonsCount: b.moonsCount,
  };
}

export function getBodyDossier(rawArgs: unknown): ToolResult<BodyDossier> {
  const parsed = GetDossierArgsSchema.safeParse(rawArgs);
  if (!parsed.success) {
    return { ok: false, error: `Invalid arguments: ${parsed.error.message}` };
  }
  const body = findBodyById(parsed.data.bodyId);
  if (!body) {
    return { ok: false, error: `Body not found in catalog: ${parsed.data.bodyId}` };
  }
  return { ok: true, data: toDossier(body) };
}

export function calculateBiometrics(rawArgs: unknown): ToolResult<BiometricsResult> {
  const parsed = BiometricsArgsSchema.safeParse(rawArgs);
  if (!parsed.success) {
    return { ok: false, error: `Invalid arguments: ${parsed.error.message}` };
  }
  const body = findBodyById(parsed.data.bodyId);
  if (!body) {
    return { ok: false, error: `Body not found in catalog: ${parsed.data.bodyId}` };
  }

  const weightKg = Number((parsed.data.earthWeightKg * body.gravityG).toFixed(2));
  const jumpHeightM = Number((parsed.data.earthJumpM / body.gravityG).toFixed(2));
  const ageInLocalYears =
    body.orbitPeriodDays > 0
      ? Number(((25 * 365.25) / body.orbitPeriodDays).toFixed(2))
      : null;

  return {
    ok: true,
    data: {
      bodyId: body.id,
      bodyName: body.name,
      gravityG: body.gravityG,
      weightKg,
      jumpHeightM,
      ageInLocalYears,
    },
  };
}

export function checkHabitableZone(rawArgs: unknown): ToolResult<HabitableZoneResult> {
  const parsed = HabitableZoneArgsSchema.safeParse(rawArgs);
  if (!parsed.success) {
    return { ok: false, error: `Invalid arguments: ${parsed.error.message}` };
  }
  const body = findBodyById(parsed.data.bodyId);
  if (!body) {
    return { ok: false, error: `Body not found in catalog: ${parsed.data.bodyId}` };
  }

  const inSolarGoldilocksZone = body.distanceAU >= 0.95 && body.distanceAU <= 1.45;
  let assessment = 'Поза зоною населеності (екстремальні умови)';
  if (body.habitabilityScore >= 0.8) {
    assessment = 'Високий потенціал населеності (у межах зони рідкої води)';
  } else if (body.habitabilityScore >= 0.4) {
    assessment = 'Гранична зона населеності (потрібен захист або теплий парниковий ефект)';
  }

  return {
    ok: true,
    data: {
      bodyId: body.id,
      bodyName: body.name,
      distanceAU: body.distanceAU,
      inSolarGoldilocksZone,
      habitabilityScore: body.habitabilityScore,
      assessment,
    },
  };
}

export function compareBodies(rawArgs: unknown): ToolResult<CompareBodiesResult> {
  const parsed = CompareBodiesArgsSchema.safeParse(rawArgs);
  if (!parsed.success) {
    return { ok: false, error: `Invalid arguments: ${parsed.error.message}` };
  }

  const found: CelestialBody[] = [];
  for (const id of parsed.data.bodyIds) {
    const body = findBodyById(id);
    if (!body) {
      return { ok: false, error: `Body not found in catalog: ${id}` };
    }
    found.push(body);
  }

  const sortedGravity = [...found].sort((a, b) => b.gravityG - a.gravityG);
  const sortedSpeed = [...found].sort((a, b) => b.orbitSpeedKmS - a.orbitSpeedKmS);
  const sortedTemp = [...found].sort((a, b) => b.meanTempC - a.meanTempC);

  return {
    ok: true,
    data: {
      bodies: found.map(toDossier),
      highestGravityId: sortedGravity[0]?.id ?? found[0]!.id,
      fastestOrbitId: sortedSpeed[0]?.id ?? found[0]!.id,
      warmestId: sortedTemp[0]?.id ?? found[0]!.id,
    },
  };
}
