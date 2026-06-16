import type {
  InvestmentMemo,
  Prediction,
  PredictionDirection,
  Sentiment,
} from "@/lib/domain/types";
import { newId } from "@/lib/id";

const FLAT_THRESHOLD = 0.02; // ±2% counts as "flat"
const HORIZONS_DAYS = [30, 90] as const;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Map an overall sentiment to a directional prediction. */
export function directionFromSentiment(sentiment: Sentiment): PredictionDirection {
  if (sentiment === "bullish") return "up";
  if (sentiment === "bearish") return "down";
  return "flat";
}

/** Classify an actual price move relative to a baseline into a direction. */
export function classifyMove(baseline: number, actual: number): PredictionDirection {
  if (baseline <= 0) return "flat";
  const change = (actual - baseline) / baseline;
  if (change > FLAT_THRESHOLD) return "up";
  if (change < -FLAT_THRESHOLD) return "down";
  return "flat";
}

function addDays(iso: string, days: number): string {
  return new Date(new Date(iso).getTime() + days * MS_PER_DAY).toISOString();
}

/**
 * Derive the directional predictions to track for a memo. One per horizon.
 * `madeAt` is supplied explicitly so this is deterministic and testable.
 */
export function buildPredictions(memo: InvestmentMemo, madeAt: string): Prediction[] {
  const direction = directionFromSentiment(memo.overallSentiment);
  const baseline = memo.financialSnapshot.price;
  return HORIZONS_DAYS.map((horizon) => ({
    id: newId(),
    memoId: memo.id,
    ticker: memo.ticker,
    predictionType: `price_direction_${horizon}d`,
    predictedValue: direction,
    baselinePrice: baseline,
    confidence: memo.confidenceScore,
    horizonDays: horizon,
    madeAt,
    evaluateAt: addDays(madeAt, horizon),
    evaluatedAt: null,
    actualValue: null,
    actualPrice: null,
    wasCorrect: null,
  }));
}

export interface PredictionOutcome {
  actualValue: PredictionDirection;
  wasCorrect: boolean;
}

/** Score a prediction against the realized price. */
export function scorePrediction(
  prediction: Prediction,
  actualPrice: number,
): PredictionOutcome {
  const baseline = prediction.baselinePrice ?? 0;
  const actualValue = classifyMove(baseline, actualPrice);
  return { actualValue, wasCorrect: actualValue === prediction.predictedValue };
}
