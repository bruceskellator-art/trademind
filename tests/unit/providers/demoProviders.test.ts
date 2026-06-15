import { describe, it, expect } from "vitest";
import { DemoMarketDataProvider } from "@/lib/providers/demo/DemoMarketDataProvider";
import { DemoNewsProvider } from "@/lib/providers/demo/DemoNewsProvider";
import { DemoFilingProvider } from "@/lib/providers/demo/DemoFilingProvider";

const market = new DemoMarketDataProvider();
const news = new DemoNewsProvider();
const filing = new DemoFilingProvider();

describe("DemoMarketDataProvider.resolveSymbol", () => {
  it('resolveSymbol("apple") returns AAPL as first result', async () => {
    const results = await market.resolveSymbol("apple");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.ticker).toBe("AAPL");
  });

  it('resolveSymbol("AAPL") returns AAPL as first result', async () => {
    const results = await market.resolveSymbol("AAPL");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.ticker).toBe("AAPL");
  });

  it('resolveSymbol("nvda") returns NVDA as first result', async () => {
    const results = await market.resolveSymbol("nvda");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.ticker).toBe("NVDA");
  });

  it('resolveSymbol("coke") returns KO as first result', async () => {
    const results = await market.resolveSymbol("coke");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.ticker).toBe("KO");
  });

  it('resolveSymbol("") returns empty array', async () => {
    expect(await market.resolveSymbol("")).toEqual([]);
  });

  it('resolveSymbol("  ") returns empty array', async () => {
    expect(await market.resolveSymbol("  ")).toEqual([]);
  });

  it("resolveSymbol with ticker-shaped unknown returns score 0.6", async () => {
    const results = await market.resolveSymbol("ZZZZ");
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.ticker).toBe("ZZZZ");
    expect(results[0]?.score).toBe(0.6);
  });
});

describe("DemoMarketDataProvider.getPriceHistory", () => {
  it("returns empty array when days is 0", async () => {
    expect(await market.getPriceHistory("AAPL", 0)).toEqual([]);
  });

  it("returns empty array when days is negative", async () => {
    expect(await market.getPriceHistory("AAPL", -1)).toEqual([]);
  });

  it("returns exactly 30 items for days=30", async () => {
    const result = await market.getPriceHistory("AAPL", 30);
    expect(result).toHaveLength(30);
  });

  it("returns dates in strictly ascending order", async () => {
    const result = await market.getPriceHistory("AAPL", 30);
    for (let i = 1; i < result.length; i++) {
      expect(result[i]!.date > result[i - 1]!.date).toBe(true);
    }
  });

  it("uses fallback for unknown ticker and still returns correct count", async () => {
    const result = await market.getPriceHistory("ZZZZ", 30);
    expect(result).toHaveLength(30);
  });
});

describe("DemoMarketDataProvider.getSnapshot", () => {
  it("returns non-null snapshot for AAPL", async () => {
    const snap = await market.getSnapshot("AAPL");
    expect(snap).not.toBeNull();
    expect(snap.price).toBeGreaterThan(0);
    expect(snap.currency).toBe("USD");
  });

  it("returns non-null snapshot for unknown ticker ZZZZ (fallback)", async () => {
    const snap = await market.getSnapshot("ZZZZ");
    expect(snap).not.toBeNull();
    expect(snap.currency).toBe("USD");
  });
});

describe("DemoMarketDataProvider.getPriceAt", () => {
  it("returns a number for AAPL on anchor date", async () => {
    const price = await market.getPriceAt("AAPL", "2026-06-20T00:00:00.000Z");
    expect(typeof price).toBe("number");
    expect(price).toBeGreaterThan(0);
  });

  it("returns null for a date before the price history starts", async () => {
    const price = await market.getPriceAt("AAPL", "2000-01-01T00:00:00.000Z");
    expect(price).toBeNull();
  });
});

describe("DemoNewsProvider", () => {
  it("search(AAPL) returns all articles when no days filter", async () => {
    const articles = await news.search("AAPL");
    expect(articles.length).toBeGreaterThan(0);
  });

  it("search(AAPL, 30) returns only articles within 30 days of anchor", async () => {
    const articles = await news.search("AAPL", 30);
    const cutoff = Date.parse("2026-06-20T00:00:00.000Z") - 30 * 86_400_000;
    for (const a of articles) {
      expect(Date.parse(a.publishedAt)).toBeGreaterThanOrEqual(cutoff);
    }
  });

  it("search returns articles for fallback ticker", async () => {
    const articles = await news.search("ZZZZ");
    expect(articles.length).toBeGreaterThan(0);
  });
});

describe("DemoFilingProvider", () => {
  it("latest(AAPL) returns a filing", async () => {
    const result = await filing.latest("AAPL", "10-Q");
    expect(result).not.toBeNull();
    expect(result?.ticker).toBe("AAPL");
    expect(result?.text.length).toBeGreaterThan(0);
  });

  it("latest(NVDA) returns a filing", async () => {
    const result = await filing.latest("NVDA", "10-Q");
    expect(result).not.toBeNull();
    expect(result?.ticker).toBe("NVDA");
  });

  it("latest for unknown ticker returns fallback filing", async () => {
    const result = await filing.latest("ZZZZ", "10-Q");
    expect(result).not.toBeNull();
    expect(result?.ticker).toBe("ZZZZ");
  });
});
