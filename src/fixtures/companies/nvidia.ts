import type { CompanyFixture } from "@/fixtures/types";
import { makePriceSeries } from "@/fixtures/priceSeries";
import {
  FINANCIAL_SOURCE_ID,
  PRICE_SOURCE_ID,
  filingSourceId,
  calcSourceId,
} from "@/lib/providers/sourceIds";

export const nvidia: CompanyFixture = {
  ticker: "NVDA",
  companyName: "NVIDIA Corporation",
  sector: "Technology",
  aliases: ["nvidia", "nvidia corporation", "nvda"],
  snapshot: {
    price: 875.4,
    currency: "USD",
    marketCap: 2_150_000_000_000,
    peRatio: 58.1,
    revenueGrowthYoY: 1.22,
    grossMargin: 0.756,
    freeCashFlow: 48_000_000_000,
    fiftyTwoWeekHigh: 974.0,
    fiftyTwoWeekLow: 430.0,
    asOf: "2026-06-20",
  },
  priceHistory: makePriceSeries(2001, 450, 890, 130),
  news: [
    {
      id: "nvda-n1",
      title: "NVIDIA Q1 FY2027 Revenue Surges 122% to $44.1B on Data Center Demand",
      url: "https://investor.nvidia.com/news/press-release-details/2026/NVIDIA-Announces-Financial-Results-for-First-Quarter-Fiscal-2027/",
      source: "NVIDIA Investor Relations",
      publishedAt: "2026-05-28T20:00:00.000Z",
      snippet:
        "NVIDIA reported Q1 FY2027 revenue of $44.1 billion, a 122% increase year-over-year, with Data Center revenue of $39.8 billion driven by Blackwell GPU shipments to hyperscalers.",
    },
    {
      id: "nvda-n2",
      title: "Blackwell GB200 Shipment Delays Push Some Revenue to Q2",
      url: null,
      source: "Reuters Technology",
      publishedAt: "2026-05-15T13:00:00.000Z",
      snippet:
        "Supply chain sources indicate that approximately $3 billion in Blackwell GB200 NVL72 rack system revenue originally expected in Q1 FY2027 slipped into Q2 due to cooling infrastructure integration challenges at two major hyperscalers.",
    },
    {
      id: "nvda-n3",
      title: "US Export Controls on H20 Chips to China Tightened Further",
      url: null,
      source: "The New York Times",
      publishedAt: "2026-06-01T16:00:00.000Z",
      snippet:
        "The Biden administration issued updated export control guidance further restricting sales of NVIDIA's H20 chip to China, a product designed to comply with earlier restrictions. NVIDIA estimates the incremental impact at roughly $3-4 billion in annualised revenue.",
    },
    {
      id: "nvda-n4",
      title: "AMD MI400 GPU Gains Traction at Microsoft Azure as NVIDIA Alternative",
      url: null,
      source: "Bloomberg Technology",
      publishedAt: "2026-06-08T10:30:00.000Z",
      snippet:
        "Microsoft Azure has begun deploying AMD's MI400 GPUs for select AI inference workloads, representing the first meaningful hyperscaler adoption of a non-NVIDIA GPU at scale, though NVIDIA still accounts for over 85% of Azure's AI compute capacity.",
    },
    {
      id: "nvda-n5",
      title: "NVIDIA NIM Microservices Platform Passes 1 Million Developer Downloads",
      url: null,
      source: "VentureBeat",
      publishedAt: "2026-06-15T09:00:00.000Z",
      snippet:
        "NVIDIA's NIM inference microservices platform surpassed one million developer downloads, signalling growing adoption of NVIDIA's software stack and its strategy to build recurring software revenue alongside hardware.",
    },
  ],
  filing: {
    ticker: "NVDA",
    kind: "10-Q",
    filedAt: "2026-06-04T00:00:00.000Z",
    url: "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=NVDA&type=10-Q",
    text: `Management's Discussion and Analysis of Financial Condition and Results of Operations

Results of Operations — First Quarter of Fiscal 2027

Revenue for the first quarter of fiscal 2027 was $44.1 billion, an increase of $24.2 billion or 122% from the first quarter of fiscal 2026. Data Center revenue was $39.8 billion, up 148% year-over-year, driven by shipments of our Blackwell architecture GPU products including the H200, B100, and B200, as well as NVLink and InfiniBand networking products. Gaming revenue was $3.1 billion, up 19% from the prior year period, reflecting continued GPU upgrade demand and laptop design wins.

Gross margin was 75.6% for the quarter, compared to 64.6% in the year-ago quarter, driven by a richer product mix favouring Blackwell products and higher software and services content. We continue to invest heavily in research and development, with R&D expenses of $3.5 billion for the quarter, focused on next-generation Rubin architecture and AI software infrastructure.

Export Control Risk: The U.S. government has imposed and may continue to impose restrictions on sales of our products to certain countries. In particular, restrictions on H20 and equivalent products in China represent ongoing revenue risk. We are actively developing products that comply with applicable regulations, but we cannot guarantee that future regulatory changes will not further reduce our addressable market.

As of April 28, 2026, we had $34.6 billion in cash, cash equivalents, and marketable securities, and generated $26.3 billion in operating cash flow during the quarter. We returned $10.0 billion to shareholders through share repurchases and $246 million in dividends.`,
  },
  agentScript: [
    {
      kind: "tool",
      thought:
        "I'll start with NVDA's current financial snapshot to assess valuation and the revenue trajectory.",
      tool: "get_financial_data",
      args: { ticker: "NVDA" },
    },
    {
      kind: "tool",
      thought:
        "Let me pull 130 days of price history — NVDA has been highly volatile and I want to understand recent momentum.",
      tool: "get_price_history",
      args: { ticker: "NVDA", days: 130 },
    },
    {
      kind: "tool",
      thought:
        "Recent news is critical for NVDA — export controls and competitive dynamics change quickly.",
      tool: "search_news",
      args: { ticker: "NVDA", days: 45 },
    },
    {
      kind: "tool",
      thought:
        "The 10-Q will give me management's own language on export control risk and the revenue composition.",
      tool: "fetch_filing",
      args: { ticker: "NVDA", kind: "10-Q" },
    },
    {
      kind: "tool",
      thought:
        "At 58x P/E and 122% revenue growth, I want to compute the PEG ratio to contextualise the valuation.",
      tool: "calculate",
      args: {
        expression: "58.1 / 122",
        description: "PEG ratio = P/E / revenue growth rate (%)",
      },
    },
    {
      kind: "final",
      thought:
        "NVDA's growth is extraordinary but the valuation already prices in sustained hypergrowth. Export controls and emerging competition are real risks. The memo should be bullish but note valuation risk prominently.",
    },
  ],
  memoDraft: {
    companyName: "NVIDIA Corporation",
    sector: "Technology",
    summary:
      "NVIDIA is a $2.15 trillion semiconductor company whose Data Center segment is the primary beneficiary of the AI infrastructure build-out. Q1 FY2027 revenue of $44.1 billion grew 122% year-over-year, driven by Blackwell GPU shipments to hyperscalers. Gross margins have expanded dramatically to 75.6%, reflecting pricing power and software mix. The stock trades at approximately 58x trailing earnings — a valuation that already prices in sustained hypergrowth and leaves little room for execution shortfalls or macro surprises.",
    bullCase: [
      {
        point:
          "Data Center revenue of $39.8 billion in Q1 FY2027, up 148% year-over-year, reflects insatiable hyperscaler demand for Blackwell GPUs; NVIDIA's CUDA software moat means switching costs are very high.",
        confidence: 0.87,
        sourceIds: ["nvda-n1", filingSourceId()],
      },
      {
        point:
          "Gross margin expansion from 64.6% to 75.6% year-over-year demonstrates exceptional pricing power and an increasingly profitable software and services mix via NIM and CUDA licensing.",
        confidence: 0.84,
        sourceIds: [FINANCIAL_SOURCE_ID, filingSourceId(), "nvda-n5"],
      },
      {
        point:
          "The PEG ratio of approximately 0.48 (P/E of 58 divided by 122% growth) suggests the stock is not expensive relative to its growth rate by traditional growth-investing frameworks.",
        confidence: 0.67,
        sourceIds: [FINANCIAL_SOURCE_ID, calcSourceId(1)],
      },
    ],
    bearCase: [
      {
        point:
          "US export controls on the H20 chip have been tightened, with NVIDIA estimating a $3-4 billion annualised revenue impact; further restrictions could meaningfully impair the China addressable market.",
        confidence: 0.79,
        sourceIds: ["nvda-n3", filingSourceId()],
      },
      {
        point:
          "AMD's MI400 GPU is gaining traction at Microsoft Azure for inference workloads, signalling the beginning of competitive pressure on NVIDIA's near-monopoly position in AI compute.",
        confidence: 0.61,
        sourceIds: ["nvda-n4"],
      },
    ],
    keyRisks: [
      {
        point:
          "Blackwell GB200 shipment delays pushed approximately $3 billion of revenue from Q1 to Q2, highlighting supply chain concentration risk; any further delays could cause a sharp guidance miss.",
        confidence: 0.72,
        sourceIds: ["nvda-n2"],
      },
      {
        point:
          "At 58x trailing P/E, any deceleration in Data Center growth from hyper-scale levels toward normalised rates (30-50%) could result in significant multiple compression and share price decline.",
        confidence: 0.76,
        sourceIds: [FINANCIAL_SOURCE_ID, PRICE_SOURCE_ID],
      },
      {
        point:
          "Some observers suggest AI capital expenditure by hyperscalers may be entering a digestion phase as deployed capacity catches up to model training needs, though there is no consensus on timing.",
        confidence: 0.45,
        sourceIds: [],
      },
    ],
    overallSentiment: "bullish",
  },
};
