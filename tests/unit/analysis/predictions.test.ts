import { describe, it, expect } from "vitest";
import {
  directionFromSentiment,
  classifyMove,
  buildPredictions,
  scorePrediction,
} from "@/lib/analysis/predictions";
import type { InvestmentMemo, Prediction } from "@/lib/domain/types";

function makeMemo(overrides: Partial<InvestmentMemo> = {}): InvestmentMemo {
  return {
    id: "memo-1",
    sessionId: "sess-1",
    ticker: "AAPL",
    companyName: "Apple Inc.",
    sector: "Technology",
    summary: "s",
    bullCase: [],
    bearCase: [],
    keyRisks: [],
    financialSnapshot: {
      price: 200,
      currency: "USD",
      marketCap: null,
      peRatio: null,
      revenueGrowthYoY: null,
      grossMargin: null,
      freeCashFlow: null,
      fiftyTwoWeekHigh: null,
      fiftyTwoWeekLow: null,
      asOf: "2026-06-20",
    },
    overallSentiment: "bullish",
    confidenceScore: 0.7,
    uncertaintyFlags: [],
    sources: [],
    mode: "demo",
    createdAt: "2026-06-20T00:00:00.000Z",
    ...overrides,
  };
}

describe("directionFromSentiment", () => {
  it("maps bullish→up, bearish→down, neutral→flat", () => {
    expect(directionFromSentiment("bullish")).toBe("up");
    expect(directionFromSentiment("bearish")).toBe("down");
    expect(directionFromSentiment("neutral")).toBe("flat");
  });
});

describe("classifyMove", () => {
  it("classifies a >2% gain as up", () => {
    expect(classifyMove(100, 103)).toBe("up");
  });
  it("classifies a >2% drop as down", () => {
    expect(classifyMove(100, 97)).toBe("down");
  });
  it("classifies a small move as flat", () => {
    expect(classifyMove(100, 101)).toBe("flat");
  });
  it("returns flat for non-positive baseline", () => {
    expect(classifyMove(0, 50)).toBe("flat");
  });
});

describe("buildPredictions", () => {
  it("creates a 30d and 90d prediction with correct evaluate dates", () => {
    const preds = buildPredictions(makeMemo(), "2026-06-20T00:00:00.000Z");
    expect(preds).toHaveLength(2);
    const p30 = preds.find((p) => p.horizonDays === 30)!;
    const p90 = preds.find((p) => p.horizonDays === 90)!;
    expect(p30.predictedValue).toBe("up");
    expect(p30.baselinePrice).toBe(200);
    expect(p30.evaluateAt).toBe("2026-07-20T00:00:00.000Z");
    expect(p90.evaluateAt).toBe("2026-09-18T00:00:00.000Z");
    expect(p30.confidence).toBe(0.7);
  });
});

describe("scorePrediction", () => {
  const base: Prediction = {
    id: "p1",
    memoId: "m1",
    ticker: "AAPL",
    predictionType: "price_direction_30d",
    predictedValue: "up",
    baselinePrice: 100,
    confidence: 0.7,
    horizonDays: 30,
    madeAt: "2026-06-20T00:00:00.000Z",
    evaluateAt: "2026-07-20T00:00:00.000Z",
    evaluatedAt: null,
    actualValue: null,
    actualPrice: null,
    wasCorrect: null,
  };

  it("marks an up prediction correct when price rises >2%", () => {
    expect(scorePrediction(base, 110)).toEqual({ actualValue: "up", wasCorrect: true });
  });
  it("marks an up prediction incorrect when price falls", () => {
    expect(scorePrediction(base, 90)).toEqual({ actualValue: "down", wasCorrect: false });
  });
});
