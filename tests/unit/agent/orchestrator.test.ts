import { describe, it, expect } from "vitest";
import { runAgentLoop } from "@/lib/agent/orchestrator";
import { DemoLLMProvider } from "@/lib/providers/demo/DemoLLMProvider";
import { DemoMarketDataProvider } from "@/lib/providers/demo/DemoMarketDataProvider";
import { DemoNewsProvider } from "@/lib/providers/demo/DemoNewsProvider";
import { DemoFilingProvider } from "@/lib/providers/demo/DemoFilingProvider";
import type { AgentContext, AgentDecision, LLMProvider } from "@/lib/providers/types";
import { FINANCIAL_SOURCE_ID } from "@/lib/providers/sourceIds";

const demoDeps = {
  llm: new DemoLLMProvider(),
  market: new DemoMarketDataProvider(),
  news: new DemoNewsProvider(),
  filing: new DemoFilingProvider(),
};

describe("runAgentLoop - AAPL", () => {
  it("trace ends in a 'final' step", async () => {
    const result = await runAgentLoop("AAPL", "research apple", demoDeps);
    const lastStep = result.trace[result.trace.length - 1];
    expect(lastStep.kind).toBe("final");
  });

  it("gathers a 'fin' source and snapshot", async () => {
    const result = await runAgentLoop("AAPL", "research apple", demoDeps);
    const finSource = result.sources.find((s) => s.id === FINANCIAL_SOURCE_ID);
    expect(finSource).toBeDefined();
    expect(result.snapshot).toBeDefined();
    expect(result.snapshot.price).toBeGreaterThan(0);
  });

  it("sources include news", async () => {
    const result = await runAgentLoop("AAPL", "research apple", demoDeps);
    const newsSources = result.sources.filter((s) => s.kind === "news");
    expect(newsSources.length).toBeGreaterThan(0);
  });

  it("onStep callback is called for each step", async () => {
    const steps: string[] = [];
    await runAgentLoop("AAPL", "research apple", demoDeps, (s) => {
      steps.push(s.kind);
    });
    expect(steps.length).toBeGreaterThan(0);
    expect(steps[steps.length - 1]).toBe("final");
  });
});

describe("runAgentLoop - stuck detection", () => {
  it("terminates when LLM always returns the same tool decision", async () => {
    const stuckLLM: LLMProvider = {
      async decideNextStep(_ctx: AgentContext): Promise<AgentDecision> {
        return { kind: "tool", thought: "stuck", tool: "get_financial_data", args: { ticker: "AAPL" } };
      },
      async synthesizeMemo() { throw new Error("not called"); },
      async judgeGroundedness() { throw new Error("not called"); },
    };
    const result = await runAgentLoop("AAPL", "test", { ...demoDeps, llm: stuckLLM });
    const lastStep = result.trace[result.trace.length - 1];
    expect(lastStep.kind).toBe("final");
    expect(result.trace.length).toBeLessThanOrEqual(30);
  });
});

describe("runAgentLoop - step cap", () => {
  it("stops at MAX_STEPS when LLM returns distinct decisions forever", async () => {
    let n = 0;
    const infiniteLLM: LLMProvider = {
      async decideNextStep(_ctx: AgentContext): Promise<AgentDecision> {
        n++;
        return { kind: "tool", thought: `step ${n}`, tool: "search_research_docs", args: { query: `query-${n}` } };
      },
      async synthesizeMemo() { throw new Error("not called"); },
      async judgeGroundedness() { throw new Error("not called"); },
    };
    const result = await runAgentLoop("AAPL", "test", { ...demoDeps, llm: infiniteLLM });
    const lastStep = result.trace[result.trace.length - 1];
    expect(lastStep.kind).toBe("final");
    const toolCallSteps = result.trace.filter((s) => s.kind === "tool_call");
    expect(toolCallSteps.length).toBeLessThanOrEqual(12);
  });
});
