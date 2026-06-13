import { describe, it, expect } from "vitest";
import { parseStooqCsv } from "@/lib/providers/real/RealMarketDataProvider";
import { parseTavilyResults } from "@/lib/providers/real/RealNewsProvider";

describe("parseStooqCsv", () => {
  it("parses date + close pairs and skips malformed rows", () => {
    const csv = "Date,Open,High,Low,Close,Volume\n2026-06-18,1,2,0.5,1.5,100\n2026-06-19,1,2,0.5,2.0,100\nbad,row\n";
    const points = parseStooqCsv(csv);
    expect(points).toEqual([
      { date: "2026-06-18", close: 1.5 },
      { date: "2026-06-19", close: 2.0 },
    ]);
  });

  it("returns empty for header-only or empty input", () => {
    expect(parseStooqCsv("Date,Open,High,Low,Close,Volume")).toEqual([]);
    expect(parseStooqCsv("")).toEqual([]);
  });
});

describe("parseTavilyResults", () => {
  it("maps results to NewsArticle with stable ids and host source", () => {
    const articles = parseTavilyResults("AAPL", [
      { title: "Apple beats", url: "https://www.reuters.com/x", content: "good news", published_date: "2026-06-19" },
      {},
    ]);
    expect(articles[0]).toMatchObject({
      id: "aapl-news-1",
      title: "Apple beats",
      source: "reuters.com",
      publishedAt: "2026-06-19",
    });
    expect(articles[1]).toMatchObject({ id: "aapl-news-2", title: "Untitled", source: "unknown" });
  });
});
