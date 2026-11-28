/**
 * Typed access layer over the Celestia observatory catalog (`celestial-data.js`).
 */

// @ts-expect-error — celestial-data.js is plain ESM JS without .d.ts
import { CELESTIAL_BODIES, DEEP_SKY_OBJECTS, ASTRONOMICAL_EVENTS } from '../celestial-data.js';

export interface AtmosphereComponent {
  readonly element: string;
  readonly percent: number;
}

export interface CelestialBody {
  readonly id: string;
  readonly name: string;
  readonly tagline: string;
  readonly category: string;
  readonly badge: string;
  readonly distanceAU: number;
  readonly distanceKm: string;
  readonly orbitPeriodDays: number;
  readonly orbitSpeedKmS: number;
  readonly radiusKm: number;
  readonly radiusEarths: number;
  readonly massEarths: number;
  readonly gravityG: number;
  readonly meanTempC: number;
  readonly tempRange: string;
  readonly atmosphere: readonly AtmosphereComponent[];
  readonly habitabilityScore: number;
  readonly discovery: string;
  readonly description: string;
  readonly notableFeatures: readonly string[];
  readonly hasRings: boolean;
  readonly moonsCount: number;
}

export interface DeepSkyObject {
  readonly id: string;
  readonly name: string;
  readonly catalog: string;
  readonly type: string;
  readonly distanceLy: string;
  readonly constellation: string;
  readonly jwstHighlight: string;
  readonly tags: readonly string[];
  readonly description: string;
}

export interface AstronomicalEvent {
  readonly title: string;
  readonly date: string;
  readonly type: string;
  readonly radiant: string;
  readonly rate: string;
  readonly description: string;
}

export interface CatalogDocument {
  readonly id: string;
  readonly kind: 'body' | 'deep-sky' | 'event';
  readonly title: string;
  readonly searchableText: string;
  readonly summary: string;
}

export const celestialBodies: readonly CelestialBody[] = CELESTIAL_BODIES as CelestialBody[];
export const deepSkyObjects: readonly DeepSkyObject[] = DEEP_SKY_OBJECTS as DeepSkyObject[];
export const astronomicalEvents: readonly AstronomicalEvent[] = ASTRONOMICAL_EVENTS as AstronomicalEvent[];

function slugifyEvent(title: string): string {
  return 'event-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/**
 * Flattens all 24 catalog entries (16 bodies, 4 deep-sky objects, 4 events)
 * into normalized documents for indexing and citation verification.
 */
export function getCatalogDocuments(): readonly CatalogDocument[] {
  const bodyDocs: CatalogDocument[] = celestialBodies.map((b) => ({
    id: b.id,
    kind: 'body',
    title: b.name,
    summary: `${b.name} (${b.badge}) — ${b.tagline}. Gravity: ${b.gravityG}g, Orbit: ${b.distanceAU} AU (${b.orbitPeriodDays} days, ${b.orbitSpeedKmS} km/s), Temp: ${b.meanTempC}°C, Habitability: ${b.habitabilityScore}.`,
    searchableText: [
      b.id,
      b.name,
      b.tagline,
      b.category,
      b.badge,
      b.discovery,
      b.description,
      ...b.notableFeatures,
      ...b.atmosphere.map((a) => a.element),
    ].join(' '),
  }));

  const deepSkyDocs: CatalogDocument[] = deepSkyObjects.map((d) => ({
    id: d.id,
    kind: 'deep-sky',
    title: d.name,
    summary: `${d.name} [${d.catalog}] — ${d.type} in ${d.constellation}, distance ${d.distanceLy}. ${d.jwstHighlight}`,
    searchableText: [
      d.id,
      d.name,
      d.catalog,
      d.type,
      d.constellation,
      d.distanceLy,
      d.jwstHighlight,
      d.description,
      ...d.tags,
    ].join(' '),
  }));

  const eventDocs: CatalogDocument[] = astronomicalEvents.map((e) => ({
    id: slugifyEvent(e.title),
    kind: 'event',
    title: e.title,
    summary: `${e.title} (${e.date}) — ${e.type}, radiant: ${e.radiant}, rate: ${e.rate}. ${e.description}`,
    searchableText: [
      e.title,
      e.date,
      e.type,
      e.radiant,
      e.rate,
      e.description,
    ].join(' '),
  }));

  return [...bodyDocs, ...deepSkyDocs, ...eventDocs];
}

export function findBodyById(bodyId: string): CelestialBody | undefined {
  const normalized = bodyId.trim().toLowerCase();
  return celestialBodies.find(
    (b) => b.id.toLowerCase() === normalized || b.name.toLowerCase() === normalized,
  );
}
