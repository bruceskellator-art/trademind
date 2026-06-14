import type { CompanyFixture } from "@/fixtures/types";
import { makePriceSeries } from "@/fixtures/priceSeries";
import {
  FINANCIAL_SOURCE_ID,
  PRICE_SOURCE_ID,
  filingSourceId,
  calcSourceId,
} from "@/lib/providers/sourceIds";

export const apple: CompanyFixture = {
  ticker: "AAPL",
  companyName: "Apple Inc.",
  sector: "Technology",
  aliases: ["apple", "apple inc", "aapl"],
  snapshot: {
    price: 189.3,
    currency: "USD",
    marketCap: 2_920_000_000_000,
    peRatio: 31.2,
    revenueGrowthYoY: 0.051,
    grossMargin: 0.461,
    freeCashFlow: 108_000_000_000,
    fiftyTwoWeekHigh: 199.62,
    fiftyTwoWeekLow: 164.08,
    asOf: "2026-06-20",
  },
  priceHistory: makePriceSeries(1001, 165, 195, 130),
  news: [
    {
      id: "aapl-n1",
      title: "Apple Reports Q2 FY2026 Revenue of $95.4B, Up 5% Year-Over-Year",
      url: "https://www.apple.com/newsroom/2026/05/apple-reports-second-quarter-results/",
      source: "Apple Newsroom",
      publishedAt: "2026-05-01T21:00:00.000Z",
      snippet:
        "Apple posted Q2 FY2026 revenue of $95.4 billion, a 5.1% increase from $90.8 billion a year ago, with services revenue reaching a record $26.6 billion.",
    },
    {
      id: "aapl-n2",
      title: "Apple Vision Pro Adoption Remains Slow as Enterprise Market Builds",
      url: null,
      source: "Bloomberg Technology",
      publishedAt: "2026-05-18T14:30:00.000Z",
      snippet:
        "Consumer demand for the $3,499 Vision Pro headset has been muted, but enterprise deployments in healthcare and manufacturing are growing, with over 800 corporate customers now active.",
    },
    {
      id: "aapl-n3",
      title: "Apple Intelligence Feature Expansion Drives iPhone Upgrade Cycle",
      url: null,
      source: "The Wall Street Journal",
      publishedAt: "2026-06-03T11:00:00.000Z",
      snippet:
        "Apple's on-device AI features, branded Apple Intelligence, are accelerating the iPhone upgrade cycle with analysts estimating a 12% lift in upgrade intent among iPhone 13 and older users.",
    },
    {
      id: "aapl-n4",
      title: "EU Digital Markets Act Compliance Costs Apple €500M in H1 2026",
      url: null,
      source: "Financial Times",
      publishedAt: "2026-06-10T09:15:00.000Z",
      snippet:
        "Apple has disclosed approximately €500 million in costs related to European Digital Markets Act compliance in the first half of 2026, including engineering work for third-party app stores and browser choice screens.",
    },
    {
      id: "aapl-n5",
      title: "Apple Announces $110B Share Buyback Program at WWDC 2026",
      url: "https://www.apple.com/newsroom/2026/06/apple-announces-buyback/",
      source: "Apple Newsroom",
      publishedAt: "2026-06-12T17:00:00.000Z",
      snippet:
        "At WWDC 2026, Apple announced a new $110 billion share repurchase authorization, continuing its capital return program which has reduced share count by over 40% since 2013.",
    },
  ],
  filing: {
    ticker: "AAPL",
    kind: "10-Q",
    filedAt: "2026-05-05T00:00:00.000Z",
    url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=AAPL&type=10-Q",
    text: `Management's Discussion and Analysis of Financial Condition and Results of Operations

Results of Operations — Second Quarter and First Half of Fiscal 2026

Net sales for the second quarter of fiscal 2026 were $95.4 billion, an increase of $4.6 billion or 5.1% compared to the second quarter of fiscal 2025. The increase was primarily driven by growth in Services, which reached a record $26.6 billion, an increase of 11.2% year-over-year, reflecting continued expansion of the installed base and higher subscription revenue across Apple TV+, Apple Music, iCloud+, and the App Store.

iPhone net sales were $46.8 billion for the quarter, essentially flat compared to the prior-year period as strong demand in emerging markets offset moderation in North America. Mac and iPad revenue increased 8% and 6%, respectively, supported by the transition to Apple Silicon and refreshed product lines. Wearables, Home and Accessories declined 4% due to the anticipated product transition cycle in AirPods.

Gross margin was 46.1% for the quarter, compared to 45.2% in the year-ago quarter, reflecting favorable services mix, partially offset by foreign exchange headwinds. Operating expenses were $14.2 billion, reflecting continued investment in research and development, particularly in silicon design and artificial intelligence. Net income was $24.7 billion, or $1.65 per diluted share.

Liquidity and Capital Resources: As of March 29, 2026, we had $67.4 billion in cash, cash equivalents, and marketable securities. We generated $28.6 billion in operating cash flow during the first half of fiscal 2026. During the quarter, we returned $27.0 billion to shareholders through share repurchases and dividends. We believe our existing cash and cash equivalents, together with cash generated from operations, will be sufficient to meet our operating requirements.`,
  },
  agentScript: [
    {
      kind: "tool",
      thought:
        "I'll start by pulling the latest financial snapshot for AAPL to understand the current valuation and fundamentals.",
      tool: "get_financial_data",
      args: { ticker: "AAPL" },
    },
    {
      kind: "tool",
      thought:
        "Now let me look at the 130-day price history to identify any trend or momentum.",
      tool: "get_price_history",
      args: { ticker: "AAPL", days: 130 },
    },
    {
      kind: "tool",
      thought:
        "I should check recent news to understand any material events in the last 30 days.",
      tool: "search_news",
      args: { ticker: "AAPL", days: 30 },
    },
    {
      kind: "tool",
      thought:
        "Let me retrieve the most recent SEC filing for more detail on revenue mix and management commentary.",
      tool: "fetch_filing",
      args: { ticker: "AAPL", kind: "10-Q" },
    },
    {
      kind: "tool",
      thought:
        "I'll calculate the P/E relative to the sector median and estimate a rough fair-value range.",
      tool: "calculate",
      args: {
        expression: "189.30 / 1.65",
        description: "Trailing P/E from current price and Q2 annualised EPS",
      },
    },
    {
      kind: "tool",
      thought:
        "Let me also compute the free-cash-flow yield to cross-check the valuation.",
      tool: "calculate",
      args: {
        expression: "108_000_000_000 / 2_920_000_000_000",
        description: "FCF yield = FCF / market cap",
      },
    },
    {
      kind: "final",
      thought:
        "I have sufficient data. Services growth is the key bull thesis; regulatory headwinds and high P/E are the main risks. I can now synthesize a balanced memo.",
    },
  ],
  memoDraft: {
    companyName: "Apple Inc.",
    sector: "Technology",
    summary:
      "Apple is a $2.9 trillion mega-cap technology company generating $189 in share price as of June 2026. The services segment delivered record revenue of $26.6 billion in Q2 FY2026, growing 11% year-over-year and meaningfully expanding gross margins. While the iPhone business remains large but mature, Apple Intelligence features are expected to catalyse an upgrade cycle. Valuation is elevated at roughly 31x trailing earnings, leaving limited margin of safety if growth decelerates.",
    bullCase: [
      {
        point:
          "Services revenue hit a record $26.6 billion in Q2 FY2026, up 11.2% year-over-year, and carries structurally higher margins than hardware, supporting gross margin expansion to 46.1%.",
        confidence: 0.82,
        sourceIds: [FINANCIAL_SOURCE_ID, "aapl-n1", filingSourceId()],
      },
      {
        point:
          "Apple's $110 billion share buyback announced in June 2026 continues a decade-long capital return programme that has reduced share count by over 40%, creating durable per-share earnings growth.",
        confidence: 0.78,
        sourceIds: ["aapl-n5"],
      },
      {
        point:
          "Free-cash-flow yield of approximately 3.7% on the current market cap signals strong cash generation capacity relative to valuation, underpinning the buyback and dividend programme.",
        confidence: 0.74,
        sourceIds: [FINANCIAL_SOURCE_ID, calcSourceId(2)],
      },
    ],
    bearCase: [
      {
        point:
          "At roughly 31x trailing P/E, Apple trades at a significant premium to the S&P 500 median; a compression to 25x on flat EPS growth would imply a ~20% downside to the current price.",
        confidence: 0.71,
        sourceIds: [FINANCIAL_SOURCE_ID, calcSourceId(1)],
      },
      {
        point:
          "EU Digital Markets Act compliance has cost Apple approximately €500 million in H1 2026 and could continue to erode App Store economics in Europe as third-party payment options expand.",
        confidence: 0.68,
        sourceIds: ["aapl-n4"],
      },
    ],
    keyRisks: [
      {
        point:
          "iPhone revenue, still nearly half of total sales, has been flat year-over-year; if the anticipated Apple Intelligence upgrade cycle fails to materialise, total revenue growth could stall below 3%.",
        confidence: 0.65,
        sourceIds: ["aapl-n3", filingSourceId()],
      },
      {
        point:
          "Apple Vision Pro enterprise adoption is growing but the consumer market remains niche at the current price point, leaving the spatial-computing growth narrative unproven.",
        confidence: 0.55,
        sourceIds: ["aapl-n2"],
      },
      {
        point:
          "Price momentum has been moderate over the past 130 days, with the stock up roughly 18% from the start of the period, but recent gains may already reflect the buyback announcement.",
        confidence: 0.5,
        sourceIds: [PRICE_SOURCE_ID],
      },
      {
        point:
          "Some macro analysts argue that consumer electronics spending is particularly sensitive to interest-rate-driven wealth effects, though this effect has been difficult to isolate in Apple's results.",
        confidence: 0.42,
        sourceIds: [],
      },
    ],
    overallSentiment: "neutral",
  },
};
