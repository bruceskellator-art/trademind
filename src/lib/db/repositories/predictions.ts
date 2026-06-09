import type { DB } from "@/lib/db/connection";
import type { Prediction, PredictionDirection } from "@/lib/domain/types";

interface PredictionRow {
  id: string;
  memo_id: string;
  ticker: string;
  prediction_type: string;
  predicted_value: PredictionDirection;
  baseline_price: number | null;
  confidence: number;
  horizon_days: number;
  made_at: string;
  evaluate_at: string;
  evaluated_at: string | null;
  actual_value: PredictionDirection | null;
  actual_price: number | null;
  was_correct: number | null;
}

function rowToPrediction(row: PredictionRow): Prediction {
  return {
    id: row.id,
    memoId: row.memo_id,
    ticker: row.ticker,
    predictionType: row.prediction_type,
    predictedValue: row.predicted_value,
    baselinePrice: row.baseline_price,
    confidence: row.confidence,
    horizonDays: row.horizon_days,
    madeAt: row.made_at,
    evaluateAt: row.evaluate_at,
    evaluatedAt: row.evaluated_at,
    actualValue: row.actual_value,
    actualPrice: row.actual_price,
    wasCorrect: row.was_correct === null ? null : row.was_correct === 1,
  };
}

export function insertPrediction(db: DB, p: Prediction): void {
  db.prepare(
    `INSERT INTO predictions
       (id, memo_id, ticker, prediction_type, predicted_value, baseline_price,
        confidence, horizon_days, made_at, evaluate_at, evaluated_at, actual_value,
        actual_price, was_correct)
     VALUES (@id, @memoId, @ticker, @predictionType, @predictedValue, @baselinePrice,
        @confidence, @horizonDays, @madeAt, @evaluateAt, @evaluatedAt, @actualValue,
        @actualPrice, @wasCorrect)`,
  ).run({
    id: p.id,
    memoId: p.memoId,
    ticker: p.ticker,
    predictionType: p.predictionType,
    predictedValue: p.predictedValue,
    baselinePrice: p.baselinePrice,
    confidence: p.confidence,
    horizonDays: p.horizonDays,
    madeAt: p.madeAt,
    evaluateAt: p.evaluateAt,
    evaluatedAt: p.evaluatedAt,
    actualValue: p.actualValue,
    actualPrice: p.actualPrice,
    wasCorrect: p.wasCorrect === null ? null : p.wasCorrect ? 1 : 0,
  });
}

export function resolvePrediction(
  db: DB,
  id: string,
  actualValue: PredictionDirection,
  actualPrice: number,
  wasCorrect: boolean,
  evaluatedAt: string,
): void {
  db.prepare(
    `UPDATE predictions
       SET actual_value = ?, actual_price = ?, was_correct = ?, evaluated_at = ?
     WHERE id = ?`,
  ).run(actualValue, actualPrice, wasCorrect ? 1 : 0, evaluatedAt, id);
}

export function listPredictions(db: DB, limit = 200): Prediction[] {
  const rows = db
    .prepare(`SELECT * FROM predictions ORDER BY made_at DESC LIMIT ?`)
    .all(Math.min(Math.max(limit, 1), 500)) as PredictionRow[];
  return rows.map(rowToPrediction);
}

/** Predictions due for evaluation (evaluate_at <= asOf and not yet evaluated). */
export function listDuePredictions(db: DB, asOf: string): Prediction[] {
  const rows = db
    .prepare(
      `SELECT * FROM predictions WHERE evaluated_at IS NULL AND evaluate_at <= ? ORDER BY evaluate_at ASC`,
    )
    .all(asOf) as PredictionRow[];
  return rows.map(rowToPrediction);
}

export function listResolvedPredictions(db: DB): Prediction[] {
  const rows = db
    .prepare(`SELECT * FROM predictions WHERE evaluated_at IS NOT NULL`)
    .all() as PredictionRow[];
  return rows.map(rowToPrediction);
}
