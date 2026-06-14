import type { CompanyFixture } from "@/fixtures/types";
import { makePriceSeries } from "@/fixtures/priceSeries";
import {
  FINANCIAL_SOURCE_ID,
  PRICE_SOURCE_ID,
  filingSourceId,
  calcSourceId,
} from "@/lib/providers/sourceIds";

export const cocaCola: CompanyFixture = {
  ticker: "KO",
  companyName: "The Coca-Cola Company",
  sector: "Consumer Defensive",
  aliases: ["coca-cola", "coca cola", "ko", "coke"],
  snapshot: {
    price: 62.4,
    currency: "USD",
    marketCap: 269_000_000_000,
    peRatio: 24.1,
    revenueGrowthYoY: 0.034,
    grossMargin: 0.601,
    freeCashFlow: 9_800_000_000,
    fiftyTwoWeekHigh: 68.22,
    fiftyTwoWeekLow: 57.1,
    asOf: "2026-06-20",
  },
  priceHistory: makePriceSeries(4001, 58, 65, 130),
  news: [
    {
      id: "ko-n1",
      title: "Coca-Cola Q1 2026 Organic Revenue Grows 6% as Pricing Power Holds",
      url: "https://investors.coca-colacompany.com/news-releases/news-release-details/coca-cola-company-reports-first-quarter-2026-results",
      source: "Coca-Cola Investor Relations",
      publishedAt: "2026-04-30T12:00:00.000Z",
      snippet:
        "The Coca-Cola Company reported Q1 2026 net revenues of $11.3 billion with organic revenue growth of 6%, driven by 4% price/mix improvement and 2% volume growth, demonstrating resilient consumer demand across sparkling soft drinks.",
    },
    {
      id: "ko-n2",
      title: "Coca-Cola Raises Full-Year 2026 Guidance on Strong Emerging Market Demand",
      url: null,
      source: "CNBC",
      publishedAt: "2026-04-30T14:00:00.000Z",
      snippet:
        "Coca-Cola raised its full-year 2026 organic revenue growth guidance to 5-6% from 4-5%, citing stronger-than-expected performance in India, Southeast Asia, and Africa, where per-capita consumption is growing rapidly.",
    },
    {
      id: "ko-n3",
      title: "Coca-Cola Increases Dividend for 64th Consecutive Year",
      url: null,
      source: "Dividend.com",
      publishedAt: "2026-02-18T15:00:00.000Z",
      snippet:
        "Coca-Cola's board approved a 5.1% increase in its quarterly dividend to $0.515 per share, marking the company's 64th consecutive year of dividend increases and maintaining its status as a Dividend King.",
    },
    {
      id: "ko-n4",
      title: "Sugar Tax Expansion in EU and UK Creates Headwind for Coca-Cola Full-Sugar Portfolio",
      url: null,
      source: "Reuters",
      publishedAt: "2026-05-22T10:00:00.000Z",
      snippet:
        "New sugar taxation measures taking effect in Germany and the Netherlands in mid-2026, combined with an expanded UK soft drinks levy, are expected to create a modest revenue headwind of approximately $400 million annualised for Coca-Cola's full-sugar beverage portfolio in Europe.",
    },
    {
      id: "ko-n5",
      title: "Coca-Cola Zero Sugar Volume Up 14% in Q1 2026 as Health Trends Accelerate",
      url: null,
      source: "Food Business News",
      publishedAt: "2026-05-05T09:00:00.000Z",
      snippet:
        "Coca-Cola Zero Sugar delivered 14% volume growth in Q1 2026, outpacing the core Coca-Cola brand, as consumers shift toward low- and no-calorie options; the zero-sugar variant now represents 28% of total Coca-Cola trademark volume globally.",
    },
  ],
  filing: {
    ticker: "KO",
    kind: "10-Q",
    filedAt: "2026-05-07T00:00:00.000Z",
    url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=KO&type=10-Q",
    text: `Management's Discussion and Analysis of Financial Condition and Results of Operations

Results of Operations — First Quarter 2026

Net revenues for the first quarter of 2026 were $11.3 billion, compared to $11.3 billion in the first quarter of 2025. Organic revenues, which exclude the impact of acquisitions, divestitures, and currency exchange rate fluctuations, grew 6% for the quarter. The 6% organic growth was driven by 4% favourable price/mix and 2% unit case volume growth. Reported net revenues were flat due to a 6-point headwind from unfavourable foreign currency exchange rates, primarily from the depreciation of the Egyptian pound, Turkish lira, and certain Latin American currencies.

Gross profit margin was 60.1% compared to 59.4% in the prior year quarter, driven by favourable pricing and concentrate pricing actions, partially offset by higher commodity costs, primarily packaging materials and sweeteners.

Our business continues to benefit from a large, diversified global footprint with operations in more than 200 countries and territories. We believe our portfolio of over 200 brands, led by Trademark Coca-Cola, provides resilience across economic cycles. We continue to invest behind our highest-potential brands, including Coca-Cola Zero Sugar, Fairlife, and our sports nutrition portfolio.

The Company generated $2.3 billion in operating cash flow in the first quarter of 2026. We returned $2.1 billion to shareholders through dividends of $1.2 billion and share repurchases of $0.9 billion. Our balance sheet remains strong with $9.4 billion in cash and short-term investments.`,
  },
  agentScript: [
    {
      kind: "tool",
      thought:
        "KO is a consumer staples stock — I'll start with the financial snapshot to assess current yield and valuation.",
      tool: "get_financial_data",
      args: { ticker: "KO" },
    },
    {
      kind: "tool",
      thought:
        "Price history will help me understand how KO has traded in a higher-rate environment over the past 130 days.",
      tool: "get_price_history",
      args: { ticker: "KO", days: 130 },
    },
    {
      kind: "tool",
      thought:
        "News will tell me about the Q1 results, dividend increase, and any regulatory headwinds.",
      tool: "search_news",
      args: { ticker: "KO", days: 60 },
    },
    {
      kind: "tool",
      thought:
        "The 10-Q will give me detail on organic growth vs. reported growth and currency headwinds.",
      tool: "fetch_filing",
      args: { ticker: "KO", kind: "10-Q" },
    },
    {
      kind: "tool",
      thought:
        "I want to compute the dividend yield and FCF yield to evaluate KO as an income investment.",
      tool: "calculate",
      args: {
        expression: "(0.515 * 4) / 62.4",
        description: "Dividend yield = annualised dividend / current price",
      },
    },
    {
      kind: "tool",
      thought: "Compute FCF yield to cross-check dividend sustainability.",
      tool: "calculate",
      args: {
        expression: "9_800_000_000 / 269_000_000_000",
        description: "FCF yield = FCF / market cap",
      },
    },
    {
      kind: "final",
      thought:
        "KO is a classic defensive compounder. Organic growth is solid, dividend is well-covered by FCF, valuation is fair. Sugar taxes and currency are manageable headwinds. Neutral overall with a slight income-oriented tilt.",
    },
  ],
  memoDraft: {
    companyName: "The Coca-Cola Company",
    sector: "Consumer Defensive",
    summary:
      "Coca-Cola is a $269 billion consumer defensive company with operations in over 200 countries and 64 consecutive years of dividend increases. Q1 2026 organic revenue grew 6%, with pricing power and emerging market volume both contributing. Reported revenues were flat due to currency headwinds. Gross margin improved to 60.1%. At 24x trailing earnings and a ~3.3% dividend yield, KO offers a relatively attractive risk-adjusted return for income-oriented investors, though it is not a high-growth story.",
    bullCase: [
      {
        point:
          "Organic revenue grew 6% in Q1 2026 with both pricing power (4%) and volume (2%) contributing, and full-year guidance was raised to 5-6%, demonstrating resilient consumer demand across markets.",
        confidence: 0.86,
        sourceIds: ["ko-n1", "ko-n2", filingSourceId()],
      },
      {
        point:
          "The annualised dividend yield of approximately 3.3% is supported by an FCF yield of roughly 3.6%, confirming strong dividend coverage and the sustainability of Coca-Cola's 64-year streak of consecutive increases.",
        confidence: 0.88,
        sourceIds: [FINANCIAL_SOURCE_ID, "ko-n3", calcSourceId(1), calcSourceId(2)],
      },
    ],
    bearCase: [
      {
        point:
          "Expanding sugar taxes in Germany, the Netherlands, and the UK are expected to create approximately $400 million in annualised revenue headwinds, pressuring the full-sugar portfolio in Europe.",
        confidence: 0.73,
        sourceIds: ["ko-n4"],
      },
      {
        point:
          "Foreign currency headwinds created a 6-point drag on reported revenues in Q1 2026; with significant exposure to emerging market currencies, sustained dollar strength could continue to suppress reported earnings.",
        confidence: 0.69,
        sourceIds: [FINANCIAL_SOURCE_ID, filingSourceId()],
      },
    ],
    keyRisks: [
      {
        point:
          "Coca-Cola Zero Sugar volume grew 14% in Q1 2026, now representing 28% of Coca-Cola trademark volume; if the full-sugar-to-zero shift accelerates faster than expected, it could create a revenue mix headwind.",
        confidence: 0.58,
        sourceIds: ["ko-n5"],
      },
      {
        point:
          "The stock has traded between $57.10 and $68.22 over the past 52 weeks, with price sensitivity to interest rate movements; rising rates reduce the relative attractiveness of KO's dividend yield vs. Treasuries.",
        confidence: 0.62,
        sourceIds: [FINANCIAL_SOURCE_ID, PRICE_SOURCE_ID],
      },
      {
        point:
          "Some health-focused investors argue that long-term secular decline in sugary drink consumption in developed markets will gradually erode Coca-Cola's core volume, though the company's portfolio diversification may offset this.",
        confidence: 0.44,
        sourceIds: [],
      },
    ],
    overallSentiment: "neutral",
  },
};
