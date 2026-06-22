import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { MemoView } from "@/components/memo/MemoView";
import type { InvestmentMemo } from "@/lib/domain/types";

const FIXTURE_MEMO: InvestmentMemo = {
  id: "memo-1",
  sessionId: "session-1",
  ticker: "AAPL",
  companyName: "Apple Inc.",
  sector: "Technology",
  summary: "Apple remains a dominant consumer electronics and services platform.",
  bullCase: [
    {
      point: "Services revenue growing rapidly.",
      confidence: 0.8,
      sourceIds: ["src-1"],
    },
  ],
  bearCase: [
    {
      point: "Hardware growth slowing in China.",
      confidence: 0.6,
      sourceIds: ["src-2"],
    },
  ],
  keyRisks: [
    {
      point: "Regulatory scrutiny of App Store practices.",
      confidence: 0.7,
      sourceIds: [],
    },
  ],
  financialSnapshot: {
    price: 189.5,
    currency: "$",
    marketCap: 2950000000000,
    peRatio: null,
    revenueGrowthYoY: 0.04,
    grossMargin: 0.44,
    freeCashFlow: 110000000000,
    fiftyTwoWeekHigh: 198.23,
    fiftyTwoWeekLow: 143.9,
    asOf: "2026-06-25",
  },
  overallSentiment: "bullish",
  confidenceScore: 0.72,
  uncertaintyFlags: ["P/E ratio data unavailable.", "Forward guidance not verified."],
  sources: [
    {
      id: "src-1",
      title: "Apple Q2 2026 Earnings",
      url: "https://example.com/aapl-q2",
      date: "2026-05-01",
      kind: "filing",
      snippet: "Services revenue grew 14% year-over-year.",
    },
    {
      id: "src-2",
      title: "Bloomberg China Sales Report",
      url: null,
      date: "2026-06-10",
      kind: "news",
      snippet: "iPhone shipments in China declined 8% in Q1.",
    },
  ],
  mode: "demo",
  createdAt: "2026-06-25T10:00:00Z",
};

describe("MemoView", () => {
  it("renders the memo summary", () => {
    render(<MemoView memo={FIXTURE_MEMO} />);
    expect(screen.getByText(/Apple remains a dominant consumer electronics/)).toBeInTheDocument();
  });

  it("renders a bull point with its source chip", () => {
    render(<MemoView memo={FIXTURE_MEMO} />);
    expect(screen.getByText("Services revenue growing rapidly.")).toBeInTheDocument();
    // Source title appears in both SourceChip and SourceList — just verify at least one
    const matches = screen.getAllByText("Apple Q2 2026 Earnings");
    expect(matches.length).toBeGreaterThan(0);
  });

  it("renders the uncertainty flags section when flags are present", () => {
    render(<MemoView memo={FIXTURE_MEMO} />);
    expect(screen.getByText(/What we couldn/)).toBeInTheDocument();
    expect(screen.getByText("P/E ratio data unavailable.")).toBeInTheDocument();
  });

  it("omits the uncertainty flags section when flags are empty", () => {
    const noFlags = { ...FIXTURE_MEMO, uncertaintyFlags: [] };
    render(<MemoView memo={noFlags} />);
    expect(screen.queryByText(/What we couldn/)).not.toBeInTheDocument();
  });

  it("shows — for null P/E ratio in snapshot", () => {
    render(<MemoView memo={FIXTURE_MEMO} />);
    // P/E ratio appears in multiple places (snapshot table + uncertainty flags) — verify at least one
    const peMatches = screen.getAllByText(/P\/E ratio/i);
    expect(peMatches.length).toBeGreaterThan(0);
    // The — em-dash appears for null fields
    const dashes = screen.getAllByText("—");
    expect(dashes.length).toBeGreaterThan(0);
  });

  it("renders a source with the correct anchor id", () => {
    const { container } = render(<MemoView memo={FIXTURE_MEMO} />);
    const anchor = container.querySelector("#source-src-1");
    expect(anchor).not.toBeNull();
  });
});
