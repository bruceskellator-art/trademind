import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { openDatabase, type DB } from "@/lib/db/connection";
import {
  insertSession,
  getSession,
  updateSessionTrace,
  finalizeSession,
} from "@/lib/db/repositories/sessions";
import {
  insertMemo,
  getMemo,
  listMemos,
  latestMemoForTicker,
  getMemoBySession,
} from "@/lib/db/repositories/memos";
import {
  insertPrediction,
  resolvePrediction,
  listDuePredictions,
  listResolvedPredictions,
} from "@/lib/db/repositories/predictions";
import {
  addToWatchlist,
  removeFromWatchlist,
  listWatchlist,
  isWatched,
} from "@/lib/db/repositories/watchlist";
import type {
  AgentStep,
  InvestmentMemo,
  Prediction,
  ResearchSession,
} from "@/lib/domain/types";

let db: DB;
beforeEach(() => {
  db = openDatabase(":memory:");
});
afterEach(() => {
  db.close();
});

function makeSession(id = "s1"): ResearchSession {
  return {
    id,
    ticker: "AAPL",
    query: "research apple",
    status: "running",
    agentTrace: [],
    mode: "demo",
    error: null,
    createdAt: "2026-06-20T00:00:00.000Z",
    completedAt: null,
  };
}

function makeMemo(id = "m1", sessionId = "s1"): InvestmentMemo {
  return {
    id,
    sessionId,
    ticker: "AAPL",
    companyName: "Apple Inc.",
    sector: "Technology",
    summary: "Summary.",
    bullCase: [{ point: "Strong cash flow", confidence: 0.8, sourceIds: ["fin"] }],
    bearCase: [],
    keyRisks: [],
    financialSnapshot: {
      price: 200,
      currency: "USD",
      marketCap: 3_000_000_000_000,
      peRatio: 28,
      revenueGrowthYoY: 0.05,
      grossMargin: 0.44,
      freeCashFlow: 100_000_000_000,
      fiftyTwoWeekHigh: 240,
      fiftyTwoWeekLow: 160,
      asOf: "2026-06-20",
    },
    overallSentiment: "neutral",
    confidenceScore: 0.62,
    uncertaintyFlags: ["Could not verify guidance"],
    sources: [
      { id: "fin", title: "Financials", url: null, date: "2026-06-20", kind: "fundamental", snippet: "FCF 100B" },
    ],
    mode: "demo",
    createdAt: "2026-06-20T00:00:00.000Z",
  };
}

function makePrediction(id = "p1", memoId = "m1"): Prediction {
  return {
    id,
    memoId,
    ticker: "AAPL",
    predictionType: "price_direction_30d",
    predictedValue: "up",
    baselinePrice: 200,
    confidence: 0.62,
    horizonDays: 30,
    madeAt: "2026-06-20T00:00:00.000Z",
    evaluateAt: "2026-07-20T00:00:00.000Z",
    evaluatedAt: null,
    actualValue: null,
    actualPrice: null,
    wasCorrect: null,
  };
}

describe("sessions repository", () => {
  it("round-trips a session and updates trace + finalizes", () => {
    insertSession(db, makeSession());
    const trace: AgentStep[] = [
      { index: 0, kind: "thought", message: "thinking", at: "2026-06-20T00:00:01.000Z" },
    ];
    updateSessionTrace(db, "s1", trace);
    finalizeSession(db, "s1", "complete", "2026-06-20T00:02:00.000Z");

    const loaded = getSession(db, "s1");
    expect(loaded?.status).toBe("complete");
    expect(loaded?.agentTrace).toHaveLength(1);
    expect(loaded?.completedAt).toBe("2026-06-20T00:02:00.000Z");
  });

  it("returns null for a missing session", () => {
    expect(getSession(db, "nope")).toBeNull();
  });
});

describe("memos repository", () => {
  beforeEach(() => insertSession(db, makeSession()));

  it("round-trips a memo with nested JSON", () => {
    insertMemo(db, makeMemo());
    const loaded = getMemo(db, "m1");
    expect(loaded?.bullCase[0].point).toBe("Strong cash flow");
    expect(loaded?.uncertaintyFlags).toEqual(["Could not verify guidance"]);
    expect(loaded?.financialSnapshot.peRatio).toBe(28);
  });

  it("filters by ticker and sentiment and finds latest", () => {
    insertMemo(db, makeMemo("m1"));
    expect(listMemos(db, { ticker: "aapl" })).toHaveLength(1);
    expect(listMemos(db, { sentiment: "bullish" })).toHaveLength(0);
    expect(latestMemoForTicker(db, "AAPL")?.id).toBe("m1");
    expect(getMemoBySession(db, "s1")?.id).toBe("m1");
  });
});

describe("predictions repository", () => {
  beforeEach(() => {
    insertSession(db, makeSession());
    insertMemo(db, makeMemo());
  });

  it("lists due and resolved predictions", () => {
    insertPrediction(db, makePrediction());
    expect(listDuePredictions(db, "2026-07-21T00:00:00.000Z")).toHaveLength(1);
    expect(listDuePredictions(db, "2026-07-01T00:00:00.000Z")).toHaveLength(0);

    resolvePrediction(db, "p1", "up", 220, true, "2026-07-20T00:00:00.000Z");
    expect(listDuePredictions(db, "2026-07-21T00:00:00.000Z")).toHaveLength(0);
    const resolved = listResolvedPredictions(db);
    expect(resolved).toHaveLength(1);
    expect(resolved[0].wasCorrect).toBe(true);
    expect(resolved[0].actualPrice).toBe(220);
  });
});

describe("watchlist repository", () => {
  it("adds, lists, checks, and removes (idempotent add)", () => {
    addToWatchlist(db, { ticker: "aapl", addedAt: "2026-06-20T00:00:00.000Z", note: null });
    addToWatchlist(db, { ticker: "AAPL", addedAt: "2026-06-20T00:00:00.000Z", note: "again" });
    expect(listWatchlist(db)).toHaveLength(1);
    expect(isWatched(db, "aapl")).toBe(true);
    removeFromWatchlist(db, "AAPL");
    expect(isWatched(db, "AAPL")).toBe(false);
  });
});
