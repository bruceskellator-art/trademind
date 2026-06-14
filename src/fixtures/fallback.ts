import type { CompanyFixture } from "@/fixtures/types";
import { makePriceSeries } from "@/fixtures/priceSeries";
import { calcSourceId, filingSourceId } from "@/lib/providers/sourceIds";

/** Deterministic hash of a string → unsigned 32-bit integer. */
function hashString(s: string): number {
  let h = 0x811c9dc5; // FNV-1a offset basis
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

export function makeFallbackFixture(ticker: string): CompanyFixture {
  const upper = ticker.toUpperCase();
  const lower = ticker.toLowerCase();
  const seed = hashString(upper);

  // Derive deterministic price range from seed
  const startPrice = 20 + (seed % 180);
  const endPrice = startPrice + ((seed >> 8) % 100) - 50;
  const safeEndPrice = Math.max(5, endPrice);

  return {
    ticker: upper,
    companyName: `${upper} Corp`,
    sector: "Unknown",
    aliases: [lower, `${lower} corp`],
    snapshot: {
      price: startPrice + 10,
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
    priceHistory: makePriceSeries(seed, startPrice, safeEndPrice, 130),
    news: [
      {
        id: `${lower}-n1`,
        title: `${upper} Corp: No Recent Coverage Found`,
        url: null,
        source: "TradeMind Demo",
        publishedAt: "2026-06-10T00:00:00.000Z",
        snippet: `No recent news articles were found for ${upper} in the demo dataset. This fixture is auto-generated.`,
      },
      {
        id: `${lower}-n2`,
        title: `${upper} Corp: Placeholder Filing Summary`,
        url: null,
        source: "TradeMind Demo",
        publishedAt: "2026-06-01T00:00:00.000Z",
        snippet: `Financial data for ${upper} is not available in the demo dataset. Please switch to live mode for real data.`,
      },
    ],
    filing: {
      ticker: upper,
      kind: "10-Q",
      filedAt: "2026-05-01T00:00:00.000Z",
      url: null,
      text: `No filing data is available for ${upper} in the demo dataset. This is a placeholder generated automatically for any unrecognised ticker. Switch to live mode to retrieve real SEC filings.`,
    },
    agentScript: [
      {
        kind: "tool",
        thought: `Fetching financial snapshot for ${upper}.`,
        tool: "get_financial_data",
        args: { ticker: upper },
      },
      {
        kind: "tool",
        thought: `Retrieving price history for ${upper}.`,
        tool: "get_price_history",
        args: { ticker: upper, days: 130 },
      },
      {
        kind: "tool",
        thought: `Searching recent news for ${upper}.`,
        tool: "search_news",
        args: { ticker: upper, days: 30 },
      },
      {
        kind: "tool",
        thought: `Computing a basic valuation ratio for ${upper}.`,
        tool: "calculate",
        args: { expression: "price / eps", description: "Trailing P/E estimate" },
      },
      {
        kind: "final",
        thought: `Insufficient data to produce a high-confidence memo for ${upper}. Generating a low-confidence placeholder.`,
      },
    ],
    memoDraft: {
      companyName: `${upper} Corp`,
      sector: null,
      summary: `${upper} is not in the TradeMind demo dataset. This memo is auto-generated with low confidence. Switch to live mode for real research.`,
      bullCase: [
        {
          point: `${upper} may have growth opportunities not captured in the demo dataset.`,
          confidence: 0.35,
          sourceIds: [calcSourceId(1)],
        },
      ],
      bearCase: [
        {
          point: `Insufficient financial data is available to assess ${upper}'s fundamentals in demo mode.`,
          confidence: 0.3,
          sourceIds: [filingSourceId()],
        },
      ],
      keyRisks: [
        {
          point: `Data completeness risk: all fields in the financial snapshot are null for ${upper} in demo mode.`,
          confidence: 0.4,
          sourceIds: [`${lower}-n1`],
        },
        {
          point: `The broader macroeconomic environment may affect ${upper}, though no specific evidence is available.`,
          confidence: 0.3,
          sourceIds: [],
        },
      ],
      overallSentiment: "neutral",
    },
  };
}
