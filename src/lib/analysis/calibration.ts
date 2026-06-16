import type {
  CalibrationBucket,
  CalibrationReport,
  Prediction,
} from "@/lib/domain/types";

const BUCKET_COUNT = 10;

function isResolved(p: Prediction): boolean {
  return p.evaluatedAt !== null && p.wasCorrect !== null;
}

/**
 * Build a calibration (reliability) report from resolved predictions.
 * Predictions are bucketed by their stated confidence into ten 10%-wide bins;
 * each non-empty bin reports mean stated confidence vs observed accuracy.
 * Brier score (mean squared error of the "correct" forecast) summarises overall
 * calibration — lower is better.
 */
export function computeCalibration(predictions: Prediction[]): CalibrationReport {
  const resolved = predictions.filter(isResolved);

  if (resolved.length === 0) {
    return { buckets: [], totalEvaluated: 0, overallAccuracy: 0, brierScore: null };
  }

  const correctCount = resolved.filter((p) => p.wasCorrect === true).length;
  const overallAccuracy = correctCount / resolved.length;

  const brierScore =
    resolved.reduce((sum, p) => {
      const outcome = p.wasCorrect ? 1 : 0;
      return sum + (p.confidence - outcome) ** 2;
    }, 0) / resolved.length;

  const buckets: CalibrationBucket[] = [];
  for (let i = 0; i < BUCKET_COUNT; i += 1) {
    const lowerBound = i / BUCKET_COUNT;
    const upperBound = (i + 1) / BUCKET_COUNT;
    const inBucket = resolved.filter((p) => {
      // Top bucket is inclusive of 1.0; others are [lower, upper).
      if (i === BUCKET_COUNT - 1) return p.confidence >= lowerBound && p.confidence <= upperBound;
      return p.confidence >= lowerBound && p.confidence < upperBound;
    });
    if (inBucket.length === 0) continue;

    const meanConfidence =
      inBucket.reduce((s, p) => s + p.confidence, 0) / inBucket.length;
    const observedAccuracy =
      inBucket.filter((p) => p.wasCorrect === true).length / inBucket.length;

    buckets.push({
      lowerBound,
      upperBound,
      meanConfidence,
      observedAccuracy,
      count: inBucket.length,
    });
  }

  return {
    buckets,
    totalEvaluated: resolved.length,
    overallAccuracy,
    brierScore,
  };
}
