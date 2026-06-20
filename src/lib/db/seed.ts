import type { DB } from "@/lib/db/connection";
import type {
  InvestmentMemo,
  Prediction,
  PredictionDirection,
  ResearchSession,
  Source,
} from "@/lib/domain/types";
import { insertSession, finalizeSession } from "@/lib/db/repositories/sessions";
import { insertMemo } from "@/lib/db/repositories/memos";
import { insertPrediction } from "@/lib/db/repositories/predictions";
import { addToWatchlist } from "@/lib/db/repositories/watchlist";
import { getFixture, FIXTURE_TICKERS } from "@/fixtures/registry";
import { isDemoMode } from "@/lib/config";
import { newId } from "@/lib/id";

// Fixed seed dates so seeding is deterministic (no Date())
const SEED_DATES: string[] = [
  "2026-05-01T10:00:00.000Z",
  "2026-05-10T10:00:00.000Z",
  "2026-05-20T10:00:00.000Z",
  "2026-06-01T10:00:00.000Z",
];

/**
 * Build a minimal Source array for a seeded memo, using the fixture's
 * financial snapshot and the first news article as evidence references.
 */
function buildSeedSources(ticker: string): Source[] {
  return [
    {
      id: "fin",
      title: `${ticker} Financial Snapshot`,
      url: null,
      date: "2026-06-20",
      kind: "fundamental",
      snippet: `Key financial metrics for ${ticker} as of June 2026.`,
    },
    {
      id: "price",
      title: `${ticker} Price History`,
      url: null,
      date: "2026-06-20",
      kind: "price",
      snippet: `Recent 130-day price series for ${ticker}.`,
    },
    {
      id: "filing",
      title: `${ticker} Latest SEC Filing`,
      url: null,
      date: "2026-06-20",
      kind: "filing",
      snippet: `Most recent quarterly filing excerpt for ${ticker}.`,
    },
  ];
}

/** Build a resolved prediction for a given memoId, ticker, and config. */
function buildResolvedPrediction(
  memoId: string,
  ticker: string,
  confidence: number,
  wasCorrect: boolean,
  madeAt: string,
  direction: PredictionDirection,
): Prediction {
  const horizonDays = 30;
  const madeMs = new Date(madeAt).getTime();
  const evaluateAtMs = madeMs + horizonDays * 24 * 60 * 60 * 1000;
  const evaluateAt = new Date(evaluateAtMs).toISOString();
  const evaluatedAt = new Date(evaluateAtMs + 24 * 60 * 60 * 1000).toISOString();

  // Derive consistent actual values:
  const actualValue: PredictionDirection = wasCorrect
    ? direction
    : direction === "up"
      ? "down"
      : direction === "down"
        ? "up"
        : "up";

  const baselinePrice = 100;
  const actualPrice = wasCorrect
    ? direction === "up"
      ? 105
      : direction === "down"
        ? 95
        : 100.5
    : direction === "up"
      ? 95
      : direction === "down"
        ? 105
        : 97;

  return {
    id: newId(),
    memoId,
    ticker,
    predictionType: `price_direction_${horizonDays}d`,
    predictedValue: direction,
    baselinePrice,
    confidence,
    horizonDays,
    madeAt,
    evaluateAt,
    evaluatedAt,
    actualValue,
    actualPrice,
    wasCorrect,
  };
}

/**
 * Seed calibration-quality predictions for the reliability diagram.
 *
 * We generate ~36 predictions spread across confidence buckets 0.2..0.95.
 * For each bucket we produce n entries and make round(confidence * n) correct
 * so the reliability diagram is well-calibrated.
 */
const CALIBRATION_BUCKETS: Array<{ confidence: number; total: number }> = [
  { confidence: 0.2, total: 4 },
  { confidence: 0.3, total: 4 },
  { confidence: 0.4, total: 4 },
  { confidence: 0.5, total: 4 },
  { confidence: 0.6, total: 4 },
  { confidence: 0.7, total: 4 },
  { confidence: 0.8, total: 4 },
  { confidence: 0.85, total: 4 },
  { confidence: 0.9, total: 4 },
];

function buildCalibrationPredictions(memoIds: string[]): Prediction[] {
  const predictions: Prediction[] = [];
  // Fixed starting date offset for calibration predictions
  const calibBaseMs = new Date("2026-01-01T10:00:00.000Z").getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  let entryIndex = 0;
  for (const bucket of CALIBRATION_BUCKETS) {
    const correctCount = Math.round(bucket.confidence * bucket.total);
    const ticker = FIXTURE_TICKERS[entryIndex % FIXTURE_TICKERS.length] ?? "AAPL";
    const memoId = memoIds[entryIndex % memoIds.length] ?? memoIds[0]!;

    for (let i = 0; i < bucket.total; i++) {
      const wasCorrect = i < correctCount;
      const madeAt = new Date(calibBaseMs + entryIndex * 7 * dayMs).toISOString();
      predictions.push(
        buildResolvedPrediction(memoId, ticker, bucket.confidence, wasCorrect, madeAt, "up"),
      );
      entryIndex++;
    }
  }

  return predictions;
}

export function seedDemoData(db: DB): void {
  // Check idempotency: if predictions already exist, skip.
  const existingCount = (
    db.prepare("SELECT COUNT(*) as cnt FROM predictions").get() as { cnt: number }
  ).cnt;
  if (existingCount > 0) return;

  const memoIds: string[] = [];

  for (let i = 0; i < FIXTURE_TICKERS.length; i++) {
    const ticker = FIXTURE_TICKERS[i]!;
    const fixture = getFixture(ticker);
    if (!fixture) continue;

    const createdAt = SEED_DATES[i] ?? SEED_DATES[0]!;
    const sessionId = newId();
    const memoId = newId();

    const session: ResearchSession = {
      id: sessionId,
      ticker,
      query: fixture.companyName,
      status: "complete",
      agentTrace: [],
      mode: "demo",
      error: null,
      createdAt,
      completedAt: createdAt,
    };

    insertSession(db, session);
    finalizeSession(db, sessionId, "complete", createdAt);

    const draft = fixture.memoDraft;
    const confidenceScore = (() => {
      // Approximate confidenceScore from the average of all bull/bear/risk point confidences
      const allPoints = [...draft.bullCase, ...draft.bearCase, ...draft.keyRisks];
      if (allPoints.length === 0) return 0.6;
      const sum = allPoints.reduce((acc, p) => acc + p.confidence, 0);
      return Math.round((sum / allPoints.length) * 100) / 100;
    })();

    const memo: InvestmentMemo = {
      id: memoId,
      sessionId,
      ticker,
      companyName: draft.companyName,
      sector: draft.sector,
      summary: draft.summary,
      bullCase: draft.bullCase,
      bearCase: draft.bearCase,
      keyRisks: draft.keyRisks,
      financialSnapshot: fixture.snapshot,
      overallSentiment: draft.overallSentiment,
      confidenceScore,
      uncertaintyFlags: [],
      sources: buildSeedSources(ticker),
      mode: "demo",
      createdAt,
    };

    insertMemo(db, memo);
    memoIds.push(memoId);

    // Add all fixture tickers to watchlist
    addToWatchlist(db, { ticker, addedAt: createdAt, note: null });
  }

  // Now seed calibration predictions
  const calibrationPredictions = buildCalibrationPredictions(memoIds);
  for (const prediction of calibrationPredictions) {
    insertPrediction(db, prediction);
  }
}

export function ensureSeeded(db: DB): void {
  if (!isDemoMode()) return;
  seedDemoData(db);
}
