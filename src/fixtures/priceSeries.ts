import type { PricePoint } from "@/lib/domain/types";

/** Fixed anchor date for all price series (most recent point). */
const ANCHOR_ISO = "2026-06-20T00:00:00.000Z";
const ANCHOR_MS = Date.parse(ANCHOR_ISO);
const MS_PER_DAY = 86_400_000;

/**
 * LCG step: returns next seed and a float in [0, 1).
 * Constants from Numerical Recipes (32-bit LCG).
 */
function lcgStep(seed: number): { next: number; value: number } {
  const next = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return { next, value: next / 4_294_967_296 };
}

/**
 * Build a deterministic price series using an LCG seeded by `seed`.
 *
 * - Oldest point first, newest (ANCHOR_ISO) last.
 * - Linear drift from `startPrice` → `endPrice` plus small LCG noise.
 * - All closes rounded to 2 decimal places and guaranteed > 0.
 * - NO Math.random(), NO Date.now(), NO argless new Date().
 */
export function makePriceSeries(
  seed: number,
  startPrice: number,
  endPrice: number,
  days: number
): PricePoint[] {
  if (days <= 0) return [];

  const series: PricePoint[] = [];
  let currentSeed = seed >>> 0; // force unsigned 32-bit

  for (let i = 0; i < days; i++) {
    // Fraction along the series (0 = oldest, 1 = newest).
    const t = days === 1 ? 0 : i / (days - 1);
    const basePrice = startPrice + t * (endPrice - startPrice);

    // Noise amplitude: ±2% of base
    const amplitude = basePrice * 0.02;
    const step1 = lcgStep(currentSeed);
    currentSeed = step1.next;
    const step2 = lcgStep(currentSeed);
    currentSeed = step2.next;

    // Noise in [-amplitude, +amplitude]
    const noise = (step1.value + step2.value - 1) * amplitude;
    const close = Math.max(0.01, Math.round((basePrice + noise) * 100) / 100);

    // Date: anchor minus (days - 1 - i) days  →  oldest first
    const daysFromAnchor = days - 1 - i;
    const ms = ANCHOR_MS - daysFromAnchor * MS_PER_DAY;
    const date = new Date(ms).toISOString().slice(0, 10) + "T00:00:00.000Z";

    series.push({ date, close });
  }

  return series;
}

/**
 * Return the close price of the most recent PricePoint whose date ≤ isoDate,
 * or null if no such point exists.
 */
export function priceAtOrBefore(
  series: PricePoint[],
  isoDate: string
): number | null {
  // Series is oldest-first; scan backwards to find latest eligible point.
  for (let i = series.length - 1; i >= 0; i--) {
    const point = series[i];
    if (point !== undefined && point.date <= isoDate) {
      return point.close;
    }
  }
  return null;
}
