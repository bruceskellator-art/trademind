import type { FinancialSnapshot, Source } from "@/lib/domain/types";

export interface ConfidenceInputs {
  snapshot: FinancialSnapshot;
  sources: Source[];
  /** Points kept after the groundedness gate. */
  keptPointCount: number;
  /** Points proposed before gating. */
  proposedPointCount: number;
}

const SNAPSHOT_FIELDS: (keyof FinancialSnapshot)[] = [
  "marketCap",
  "peRatio",
  "revenueGrowthYoY",
  "grossMargin",
  "freeCashFlow",
  "fiftyTwoWeekHigh",
  "fiftyTwoWeekLow",
];

/** Fraction of optional snapshot fields that are populated (0..1). */
export function dataCompleteness(snapshot: FinancialSnapshot): number {
  const present = SNAPSHOT_FIELDS.filter((f) => snapshot[f] !== null).length;
  return present / SNAPSHOT_FIELDS.length;
}

/** Coverage from distinct evidence kinds gathered (news, filing, fundamentals…). */
function sourceCoverage(sources: Source[]): number {
  const kinds = new Set(sources.map((s) => s.kind));
  // Up to 4 meaningful kinds: fundamental, news, filing, calculation/price.
  return Math.min(kinds.size, 4) / 4;
}

/**
 * Overall memo confidence (0..1). Built so that thin-data tickers are
 * STRUCTURALLY unable to score high: it blends data completeness, source
 * coverage, and the share of proposed claims that survived the groundedness gate.
 */
export function computeConfidence(inputs: ConfidenceInputs): number {
  const completeness = dataCompleteness(inputs.snapshot);
  const coverage = sourceCoverage(inputs.sources);
  const groundedRatio =
    inputs.proposedPointCount === 0
      ? 0
      : inputs.keptPointCount / inputs.proposedPointCount;

  const raw = 0.4 * completeness + 0.25 * coverage + 0.35 * groundedRatio;
  // Keep within a sane band — never fully certain, never zero when some signal exists.
  return clamp(raw, 0, 0.95);
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, n));
}
