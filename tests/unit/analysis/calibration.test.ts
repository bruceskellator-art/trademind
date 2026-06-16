import { describe, it, expect } from "vitest";
import { computeCalibration } from "@/lib/analysis/calibration";
import type { Prediction } from "@/lib/domain/types";

function pred(confidence: number, wasCorrect: boolean | null, evaluated = true): Prediction {
  return {
    id: `p-${Math.round(confidence * 100)}-${wasCorrect}-${Math.random()}`,
    memoId: "m",
    ticker: "AAPL",
    predictionType: "price_direction_30d",
    predictedValue: "up",
    baselinePrice: 100,
    confidence,
    horizonDays: 30,
    madeAt: "2026-01-01T00:00:00.000Z",
    evaluateAt: "2026-02-01T00:00:00.000Z",
    evaluatedAt: evaluated ? "2026-02-01T00:00:00.000Z" : null,
    actualValue: wasCorrect === null ? null : "up",
    actualPrice: 110,
    wasCorrect,
  };
}

describe("computeCalibration", () => {
  it("returns an empty report when nothing is resolved", () => {
    const report = computeCalibration([pred(0.7, null, false)]);
    expect(report.totalEvaluated).toBe(0);
    expect(report.buckets).toHaveLength(0);
    expect(report.brierScore).toBeNull();
  });

  it("ignores unresolved predictions in counts", () => {
    const report = computeCalibration([
      pred(0.8, true),
      pred(0.8, null, false),
    ]);
    expect(report.totalEvaluated).toBe(1);
  });

  it("computes overall accuracy", () => {
    const report = computeCalibration([
      pred(0.7, true),
      pred(0.7, false),
      pred(0.7, true),
      pred(0.7, true),
    ]);
    expect(report.overallAccuracy).toBeCloseTo(0.75, 5);
  });

  it("buckets by confidence and reports observed accuracy per bucket", () => {
    const report = computeCalibration([
      pred(0.15, false),
      pred(0.15, false),
      pred(0.85, true),
      pred(0.85, true),
    ]);
    const low = report.buckets.find((b) => b.lowerBound === 0.1)!;
    const high = report.buckets.find((b) => b.lowerBound === 0.8)!;
    expect(low.observedAccuracy).toBe(0);
    expect(low.count).toBe(2);
    expect(high.observedAccuracy).toBe(1);
    expect(high.count).toBe(2);
  });

  it("computes a Brier score (perfect confidence → 0)", () => {
    const report = computeCalibration([pred(1, true), pred(0, false)]);
    expect(report.brierScore).toBeCloseTo(0, 5);
  });

  it("places a 1.0 confidence prediction in the top bucket", () => {
    const report = computeCalibration([pred(1, true)]);
    expect(report.buckets).toHaveLength(1);
    expect(report.buckets[0].upperBound).toBe(1);
  });
});
