import { describe, it, expect } from "vitest";
import { generateMemo } from "@/lib/memo/generator";
import { runAgentLoop, type ResearchResult } from "@/lib/agent/orchestrator";
import { DemoLLMProvider } from "@/lib/providers/demo/DemoLLMProvider";
import { DemoMarketDataProvider } from "@/lib/providers/demo/DemoMarketDataProvider";
import { DemoNewsProvider } from "@/lib/providers/demo/DemoNewsProvider";
import { DemoFilingProvider } from "@/lib/providers/demo/DemoFilingProvider";
import type {
  AgentContext,
  AgentDecision,
  Evidence,
  GroundednessVerdict,
  LLMProvider,
  MemoDraft,
} from "@/lib/providers/types";
import { FINANCIAL_SOURCE_ID } from "@/lib/providers/sourceIds";

const demoDeps = {
  llm: new DemoLLMProvider(),
  market: new DemoMarketDataProvider(),
  news: new DemoNewsProvider(),
  filing: new DemoFilingProvider(),
};

const NOW = "2026-06-20T00:00:00.000Z";

describe("generateMemo - AAPL", () => {
  it("demotes the empty-sourceIds point to uncertaintyFlags, not in any kept list", async () => {
    const result = await runAgentLoop("AAPL", "research apple", demoDeps);
    const { memo } = await generateMemo({
      sessionId: "test-session",
      ticker: "AAPL",
      query: "research apple",
      result,
      llm: demoDeps.llm,
      mode: "demo",
      now: NOW,
    });
    const allKeptPoints = [...memo.bullCase, ...memo.bearCase, ...memo.keyRisks];
    const emptySourcePoint = allKeptPoints.find((p) => p.sourceIds.length === 0);
    expect(emptySourcePoint).toBeUndefined();
    const hasFlag = memo.uncertaintyFlags.some((f) => f.includes("Could not verify"));
    expect(hasFlag).toBe(true);
  });

  it("every kept MemoPoint.sourceId resolves to a memo.sources id", async () => {
    const result = await runAgentLoop("AAPL", "research apple", demoDeps);
    const { memo } = await generateMemo({
      sessionId: "test-session",
      ticker: "AAPL",
      query: "research apple",
      result,
      llm: demoDeps.llm,
      mode: "demo",
      now: NOW,
    });
    const sourceIds = new Set(memo.sources.map((s) => s.id));
    const allKeptPoints = [...memo.bullCase, ...memo.bearCase, ...memo.keyRisks];
    for (const point of allKeptPoints) {
      for (const sid of point.sourceIds) {
        expect(sourceIds.has(sid)).toBe(true);
      }
    }
  });

  it("confidenceScore is in (0, 0.95]", async () => {
    const result = await runAgentLoop("AAPL", "research apple", demoDeps);
    const { memo } = await generateMemo({
      sessionId: "test-session",
      ticker: "AAPL",
      query: "research apple",
      result,
      llm: demoDeps.llm,
      mode: "demo",
      now: NOW,
    });
    expect(memo.confidenceScore).toBeGreaterThan(0);
    expect(memo.confidenceScore).toBeLessThanOrEqual(0.95);
  });

  it("predictions has length 2 with horizons 30 and 90", async () => {
    const result = await runAgentLoop("AAPL", "research apple", demoDeps);
    const { predictions } = await generateMemo({
      sessionId: "test-session",
      ticker: "AAPL",
      query: "research apple",
      result,
      llm: demoDeps.llm,
      mode: "demo",
      now: NOW,
    });
    expect(predictions).toHaveLength(2);
    const horizons = predictions.map((p) => p.horizonDays).sort((a, b) => a - b);
    expect(horizons).toEqual([30, 90]);
  });
});

describe("generateMemo - dangling source refs (anti-hallucination)", () => {
  // An LLM that always grounds, paired with a draft that cites a source id NOT
  // present in the gathered sources. The dangling ref must be stripped BEFORE the
  // gate so the point is demoted, never kept with empty sourceIds.
  const DRAFT: MemoDraft = {
    companyName: "Test Co.",
    sector: "Tech",
    summary: "summary",
    bullCase: [
      // Cites only a source that was NOT gathered → should be demoted.
      { point: "Hallucinated bull point.", confidence: 0.8, sourceIds: ["ghost-source"] },
      // Cites a real gathered source → should be kept.
      { point: "Grounded bull point.", confidence: 0.8, sourceIds: [FINANCIAL_SOURCE_ID] },
    ],
    bearCase: [],
    keyRisks: [],
    overallSentiment: "neutral",
  };

  const stubLLM: LLMProvider = {
    async decideNextStep(_ctx: AgentContext): Promise<AgentDecision> {
      return { kind: "final", thought: "done" };
    },
    async synthesizeMemo(): Promise<MemoDraft> {
      return JSON.parse(JSON.stringify(DRAFT)) as MemoDraft;
    },
    // Always grounded — proves the demotion comes from stripping, not the judge.
    async judgeGroundedness(): Promise<GroundednessVerdict> {
      return { grounded: true, reason: "stub grounds everything" };
    },
  };

  it("demotes a point citing only a non-gathered source, never keeps it with empty sourceIds", async () => {
    const result: ResearchResult = await runAgentLoop("AAPL", "q", {
      ...demoDeps,
      llm: stubLLM,
    });

    const { memo } = await generateMemo({
      sessionId: "s",
      ticker: "AAPL",
      query: "q",
      result,
      llm: stubLLM,
      mode: "demo",
      now: NOW,
    });

    const allKept = [...memo.bullCase, ...memo.bearCase, ...memo.keyRisks];
    // No kept point may have empty sourceIds.
    expect(allKept.every((p) => p.sourceIds.length > 0)).toBe(true);
    // The hallucinated point must not appear in any kept list.
    expect(allKept.some((p) => p.point === "Hallucinated bull point.")).toBe(false);
    // It is demoted to an uncertainty flag instead.
    expect(
      memo.uncertaintyFlags.some((f) => f.includes("Hallucinated bull point.")),
    ).toBe(true);
    // The grounded point survives.
    expect(allKept.some((p) => p.point === "Grounded bull point.")).toBe(true);
  });

  it("dedupes uncertaintyFlags", async () => {
    const dupDraft: MemoDraft = {
      ...DRAFT,
      bullCase: [
        { point: "Same flag", confidence: 0.5, sourceIds: ["ghost"] },
        { point: "Same flag", confidence: 0.5, sourceIds: ["ghost"] },
      ],
    };
    const dupLLM: LLMProvider = {
      ...stubLLM,
      async synthesizeMemo(): Promise<MemoDraft> {
        return JSON.parse(JSON.stringify(dupDraft)) as MemoDraft;
      },
    };
    const result = await runAgentLoop("AAPL", "q", { ...demoDeps, llm: dupLLM });
    const { memo } = await generateMemo({
      sessionId: "s",
      ticker: "AAPL",
      query: "q",
      result,
      llm: dupLLM,
      mode: "demo",
      now: NOW,
    });
    const unique = new Set(memo.uncertaintyFlags);
    expect(unique.size).toBe(memo.uncertaintyFlags.length);
  });
});
