import { describe, it, expect, vi } from "vitest";
import { gatePoints } from "@/lib/memo/groundedness";
import { computeConfidence, dataCompleteness } from "@/lib/memo/score";
import type { MemoPoint, FinancialSnapshot, Source } from "@/lib/domain/types";
import type { Evidence } from "@/lib/providers/types";

const ev = (id: string): Evidence => ({ sourceId: id, kind: "news", text: `evidence ${id}` });

describe("gatePoints", () => {
  it("demotes points with no sources to uncertainty flags", async () => {
    const points: MemoPoint[] = [{ point: "Unbacked claim", confidence: 0.5, sourceIds: [] }];
    const judge = vi.fn();
    const result = await gatePoints(points, new Map(), judge);
    expect(result.kept).toHaveLength(0);
    expect(result.uncertaintyFlags).toEqual(["Could not verify: Unbacked claim"]);
    expect(judge).not.toHaveBeenCalled();
  });

  it("keeps points the judge confirms as grounded", async () => {
    const points: MemoPoint[] = [{ point: "Grounded", confidence: 0.8, sourceIds: ["a"] }];
    const map = new Map([["a", ev("a")]]);
    const judge = vi.fn().mockResolvedValue({ grounded: true, reason: "ok" });
    const result = await gatePoints(points, map, judge);
    expect(result.kept).toHaveLength(1);
    expect(result.uncertaintyFlags).toHaveLength(0);
  });

  it("demotes points the judge rejects", async () => {
    const points: MemoPoint[] = [{ point: "Hallucinated", confidence: 0.9, sourceIds: ["a"] }];
    const map = new Map([["a", ev("a")]]);
    const judge = vi.fn().mockResolvedValue({ grounded: false, reason: "unsupported" });
    const result = await gatePoints(points, map, judge);
    expect(result.kept).toHaveLength(0);
    expect(result.uncertaintyFlags[0]).toContain("Hallucinated");
  });

  it("demotes when cited source has no evidence available", async () => {
    const points: MemoPoint[] = [{ point: "Dangling ref", confidence: 0.7, sourceIds: ["missing"] }];
    const judge = vi.fn();
    const result = await gatePoints(points, new Map(), judge);
    expect(result.kept).toHaveLength(0);
    expect(judge).not.toHaveBeenCalled();
  });
});

const fullSnapshot: FinancialSnapshot = {
  price: 200,
  currency: "USD",
  marketCap: 1,
  peRatio: 1,
  revenueGrowthYoY: 1,
  grossMargin: 1,
  freeCashFlow: 1,
  fiftyTwoWeekHigh: 1,
  fiftyTwoWeekLow: 1,
  asOf: "2026-06-20",
};

describe("dataCompleteness", () => {
  it("is 1 when all optional fields present", () => {
    expect(dataCompleteness(fullSnapshot)).toBe(1);
  });
  it("drops as fields go null", () => {
    expect(dataCompleteness({ ...fullSnapshot, marketCap: null, peRatio: null })).toBeCloseTo(5 / 7, 5);
  });
});

describe("computeConfidence", () => {
  const sources: Source[] = [
    { id: "fin", title: "f", url: null, date: null, kind: "fundamental", snippet: "" },
    { id: "n1", title: "n", url: null, date: null, kind: "news", snippet: "" },
    { id: "fl", title: "fl", url: null, date: null, kind: "filing", snippet: "" },
  ];

  it("rewards complete data, broad coverage, and grounded points", () => {
    const high = computeConfidence({ snapshot: fullSnapshot, sources, keptPointCount: 4, proposedPointCount: 4 });
    const low = computeConfidence({
      snapshot: { ...fullSnapshot, marketCap: null, peRatio: null, revenueGrowthYoY: null, grossMargin: null, freeCashFlow: null, fiftyTwoWeekHigh: null, fiftyTwoWeekLow: null },
      sources: [],
      keptPointCount: 1,
      proposedPointCount: 4,
    });
    expect(high).toBeGreaterThan(low);
    expect(high).toBeLessThanOrEqual(0.95);
    expect(low).toBeGreaterThanOrEqual(0);
  });

  it("never reaches absolute certainty", () => {
    expect(computeConfidence({ snapshot: fullSnapshot, sources, keptPointCount: 9, proposedPointCount: 9 })).toBeLessThanOrEqual(0.95);
  });
});
