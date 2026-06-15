import { describe, it, expect } from "vitest";
import { FIXTURES, FIXTURE_TICKERS } from "@/fixtures/registry";
import { makeFallbackFixture } from "@/fixtures/fallback";
import {
  FINANCIAL_SOURCE_ID,
  PRICE_SOURCE_ID,
  filingSourceId,
  calcSourceId,
} from "@/lib/providers/sourceIds";

/** Build the set of valid source IDs for a fixture's news articles. */
function newsIds(ticker: string): Set<string> {
  const fixture = FIXTURES[ticker];
  if (!fixture) return new Set();
  return new Set(fixture.news.map((n) => n.id));
}

/** All valid source IDs for a given ticker (includes fallback news IDs). */
function validSourceIds(ticker: string, fixture: { news: { id: string }[] }): Set<string> {
  const ids = new Set<string>([
    FINANCIAL_SOURCE_ID,
    PRICE_SOURCE_ID,
    filingSourceId(),
    // calc source IDs 1-10
    ...Array.from({ length: 10 }, (_, i) => calcSourceId(i + 1)),
  ]);
  // Add news IDs from FIXTURES registry
  for (const id of newsIds(ticker)) ids.add(id);
  // Also add news IDs directly from the fixture (handles fallback)
  for (const article of fixture.news) ids.add(article.id);
  return ids;
}

const ALL_TICKERS = [...FIXTURE_TICKERS, "ZZZZ"] as const;

describe("fixture integrity", () => {
  for (const ticker of ALL_TICKERS) {
    const fixture =
      ticker === "ZZZZ" ? makeFallbackFixture("ZZZZ") : FIXTURES[ticker];

    if (!fixture) {
      it(`${ticker} fixture exists`, () => expect(fixture).toBeDefined());
      continue;
    }

    const valid = validSourceIds(ticker === "ZZZZ" ? "ZZZZ" : ticker, fixture);

    describe(ticker, () => {
      it("has non-empty aliases array", () => {
        expect(fixture.aliases.length).toBeGreaterThan(0);
      });

      it("has priceHistory of at least 120 points", () => {
        expect(fixture.priceHistory.length).toBeGreaterThanOrEqual(120);
      });

      it("agentScript ends with a step of kind 'final'", () => {
        const last = fixture.agentScript[fixture.agentScript.length - 1];
        expect(last?.kind).toBe("final");
      });

      it("all MemoPoint confidence values are between 0 and 1", () => {
        const allPoints = [
          ...fixture.memoDraft.bullCase,
          ...fixture.memoDraft.bearCase,
          ...fixture.memoDraft.keyRisks,
        ];
        for (const point of allPoints) {
          expect(point.confidence).toBeGreaterThanOrEqual(0);
          expect(point.confidence).toBeLessThanOrEqual(1);
        }
      });

      it("every non-empty MemoPoint.sourceIds references a valid source ID", () => {
        const allPoints = [
          ...fixture.memoDraft.bullCase,
          ...fixture.memoDraft.bearCase,
          ...fixture.memoDraft.keyRisks,
        ];
        for (const point of allPoints) {
          if (point.sourceIds.length === 0) continue;
          for (const id of point.sourceIds) {
            expect(valid.has(id)).toBe(true);
          }
        }
      });

      it("has at least one MemoPoint with empty sourceIds []", () => {
        const allPoints = [
          ...fixture.memoDraft.bullCase,
          ...fixture.memoDraft.bearCase,
          ...fixture.memoDraft.keyRisks,
        ];
        const hasEmpty = allPoints.some((p) => p.sourceIds.length === 0);
        expect(hasEmpty).toBe(true);
      });
    });
  }
});
