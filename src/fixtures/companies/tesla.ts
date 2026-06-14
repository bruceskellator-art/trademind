import type { CompanyFixture } from "@/fixtures/types";
import { makePriceSeries } from "@/fixtures/priceSeries";
import {
  FINANCIAL_SOURCE_ID,
  PRICE_SOURCE_ID,
  filingSourceId,
  calcSourceId,
} from "@/lib/providers/sourceIds";

export const tesla: CompanyFixture = {
  ticker: "TSLA",
  companyName: "Tesla, Inc.",
  sector: "Consumer Cyclical",
  aliases: ["tesla", "tesla inc", "tsla"],
  snapshot: {
    price: 198.5,
    currency: "USD",
    marketCap: 632_000_000_000,
    peRatio: 52.8,
    revenueGrowthYoY: -0.038,
    grossMargin: 0.173,
    freeCashFlow: 1_200_000_000,
    fiftyTwoWeekHigh: 271.0,
    fiftyTwoWeekLow: 138.8,
    asOf: "2026-06-20",
  },
  priceHistory: makePriceSeries(3001, 180, 220, 130),
  news: [
    {
      id: "tsla-n1",
      title: "Tesla Q1 2026 Deliveries Fall 13% Year-Over-Year to 336,681 Vehicles",
      url: null,
      source: "Reuters",
      publishedAt: "2026-04-02T20:00:00.000Z",
      snippet:
        "Tesla delivered 336,681 vehicles in Q1 2026, down 13% from 386,810 in Q1 2025, marking the second consecutive quarter of year-over-year delivery declines as demand softness and Elon Musk's political activities weigh on brand sentiment.",
    },
    {
      id: "tsla-n2",
      title: "Tesla Gross Margin Compresses to 17.3% as Price Cuts Persist",
      url: null,
      source: "The Wall Street Journal",
      publishedAt: "2026-04-22T21:00:00.000Z",
      snippet:
        "Tesla's automotive gross margin fell to 17.3% in Q1 2026 from 18.9% in Q1 2025, as the company continued to cut prices on the Model 3 and Model Y to defend market share against BYD and other Chinese EV makers.",
    },
    {
      id: "tsla-n3",
      title: "Tesla Robotaxi Service Launches in Austin with 50-Vehicle Fleet",
      url: "https://www.tesla.com/blog/robotaxi-austin-launch",
      source: "Tesla Blog",
      publishedAt: "2026-06-05T18:00:00.000Z",
      snippet:
        "Tesla launched its Cybercab robotaxi service in Austin, Texas with an initial fleet of 50 vehicles operating in a geofenced area. The service is invitation-only and free during the initial evaluation phase, with commercial pricing expected in Q4 2026.",
    },
    {
      id: "tsla-n4",
      title: "BYD Surpasses Tesla in Global EV Sales for Third Consecutive Quarter",
      url: null,
      source: "Financial Times",
      publishedAt: "2026-05-10T08:00:00.000Z",
      snippet:
        "BYD sold 1.26 million battery-electric vehicles globally in Q1 2026, extending its lead over Tesla for the third consecutive quarter, with particularly strong growth in Southeast Asia and Europe's mid-range segment.",
    },
    {
      id: "tsla-n5",
      title: "Tesla Energy Storage Deployments Hit Record 10.4 GWh in Q1 2026",
      url: null,
      source: "Electrek",
      publishedAt: "2026-04-25T14:00:00.000Z",
      snippet:
        "Tesla deployed a record 10.4 GWh of energy storage products in Q1 2026, up 154% year-over-year, with the Megapack business emerging as a bright spot amid auto segment headwinds.",
    },
  ],
  filing: {
    ticker: "TSLA",
    kind: "10-Q",
    filedAt: "2026-04-24T00:00:00.000Z",
    url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=TSLA&type=10-Q",
    text: `Management's Discussion and Analysis of Financial Condition and Results of Operations

Results of Operations — First Quarter 2026

Total revenues for the first quarter of 2026 were $21.3 billion, a decrease of 3.8% compared to $22.1 billion in the first quarter of 2025. Automotive revenues decreased 6.1% to $17.4 billion, reflecting lower average selling prices and decreased vehicle deliveries, partially offset by growth in regulatory credit sales of $0.6 billion. Energy Generation and Storage revenues increased 154% to $2.7 billion, driven by Megapack deployments.

Gross profit for the quarter was $3.7 billion, representing a gross margin of 17.3%, compared to 17.4% in Q1 2025. The decrease in automotive gross margin reflects continued pricing actions taken to maintain competitiveness globally, partially offset by manufacturing cost reductions and higher software-enabled feature revenue. Operating expenses were $2.6 billion, including $1.2 billion in research and development expense focused on next-generation vehicles and autonomous driving software.

Our Autopilot and Full Self-Driving software continues to improve through over-the-air updates. We have initiated the Cybercab robotaxi launch in Austin, Texas, which we believe represents a significant long-term opportunity. However, commercial scale and regulatory approvals remain uncertain and will take time to achieve.

Cash and cash equivalents were $18.4 billion at March 31, 2026. Free cash flow was $1.2 billion for the quarter, reflecting disciplined capital expenditure management during a period of revenue pressure.`,
  },
  agentScript: [
    {
      kind: "tool",
      thought:
        "I need the latest financial snapshot for TSLA — the story has shifted significantly with margin compression.",
      tool: "get_financial_data",
      args: { ticker: "TSLA" },
    },
    {
      kind: "tool",
      thought:
        "Price history will show me how the market has been pricing in the delivery and margin deterioration.",
      tool: "get_price_history",
      args: { ticker: "TSLA", days: 130 },
    },
    {
      kind: "tool",
      thought:
        "Recent news will tell me about the robotaxi launch and competitive dynamics with BYD.",
      tool: "search_news",
      args: { ticker: "TSLA", days: 60 },
    },
    {
      kind: "tool",
      thought:
        "The 10-Q will give me management's framing on the autonomous driving progress and energy segment.",
      tool: "fetch_filing",
      args: { ticker: "TSLA", kind: "10-Q" },
    },
    {
      kind: "tool",
      thought:
        "I want to calculate the FCF yield to see how stretched the valuation is relative to current cash generation.",
      tool: "calculate",
      args: {
        expression: "1_200_000_000 * 4 / 632_000_000_000",
        description: "Annualised FCF yield = (Q1 FCF * 4) / market cap",
      },
    },
    {
      kind: "final",
      thought:
        "Tesla is a high-uncertainty situation: the auto business is under pressure, but robotaxi and energy storage offer optionality. The valuation is very stretched at 52x P/E on declining revenue. I'll rate this neutral with a cautious lean.",
    },
  ],
  memoDraft: {
    companyName: "Tesla, Inc.",
    sector: "Consumer Cyclical",
    summary:
      "Tesla is a $632 billion EV and energy company facing simultaneous pressure on vehicle deliveries and automotive gross margins in 2026. Q1 2026 deliveries fell 13% year-over-year and revenue declined 3.8%, with gross margin at 17.3%. Against this, the Energy Storage segment is growing explosively and the Cybercab robotaxi has launched in Austin — albeit at tiny scale. The stock trades at 52x trailing earnings on declining revenue, embedding a significant optionality premium for autonomous driving that is yet to be commercially validated.",
    bullCase: [
      {
        point:
          "Tesla Energy Storage deployed a record 10.4 GWh in Q1 2026, up 154% year-over-year, and generates higher margins than the auto segment, providing a growing earnings diversification away from vehicle sales.",
        confidence: 0.79,
        sourceIds: ["tsla-n5", filingSourceId()],
      },
      {
        point:
          "The Cybercab robotaxi launch in Austin marks the beginning of Tesla's autonomous mobility revenue stream; if scaled to major cities by 2027, it could represent a structurally new high-margin business.",
        confidence: 0.52,
        sourceIds: ["tsla-n3", filingSourceId()],
      },
    ],
    bearCase: [
      {
        point:
          "Vehicle deliveries declined 13% year-over-year in Q1 2026 to 336,681 units, while BYD outsold Tesla globally for the third consecutive quarter, signalling sustained competitive share loss.",
        confidence: 0.83,
        sourceIds: ["tsla-n1", "tsla-n4"],
      },
      {
        point:
          "Automotive gross margin compressed to 17.3% despite ongoing price cuts, and the annualised FCF yield on the current market cap is under 1%, implying the market is paying a very high price for optionality.",
        confidence: 0.76,
        sourceIds: [FINANCIAL_SOURCE_ID, "tsla-n2", calcSourceId(1)],
      },
    ],
    keyRisks: [
      {
        point:
          "Robotaxi commercial viability depends on regulatory approval across multiple US states and internationally; any adverse regulatory ruling or safety incident could reset the autonomous driving timeline by years.",
        confidence: 0.71,
        sourceIds: ["tsla-n3", filingSourceId()],
      },
      {
        point:
          "The 52-week high-to-low range of $271 to $138.80 shows extreme price volatility; the stock is highly sensitive to Elon Musk's public statements and political activities, which creates non-fundamental price risk.",
        confidence: 0.66,
        sourceIds: [FINANCIAL_SOURCE_ID, PRICE_SOURCE_ID],
      },
      {
        point:
          "Some analysts believe Tesla's brand damage in key European and North American markets from its CEO's political profile is structural rather than cyclical, though this is difficult to quantify precisely.",
        confidence: 0.41,
        sourceIds: [],
      },
    ],
    overallSentiment: "neutral",
  },
};
