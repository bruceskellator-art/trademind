import { describe, it, expect } from "vitest";
import { executeTool, isAgentToolName } from "@/lib/agent/tools";
import { DemoMarketDataProvider } from "@/lib/providers/demo/DemoMarketDataProvider";
import { DemoNewsProvider } from "@/lib/providers/demo/DemoNewsProvider";
import { DemoFilingProvider } from "@/lib/providers/demo/DemoFilingProvider";
import { FINANCIAL_SOURCE_ID, calcSourceId } from "@/lib/providers/sourceIds";
import type { AgentDecision } from "@/lib/providers/types";

const providers = {
  market: new DemoMarketDataProvider(),
  news: new DemoNewsProvider(),
  filing: new DemoFilingProvider(),
};

describe("tools - calculate", () => {
  it("evaluates 2 + 3 * 4 = 14", async () => {
    const counter = { n: 0 };
    const result = await executeTool(
      { kind: "tool", thought: "", tool: "calculate", args: { expression: "2 + 3 * 4" } },
      providers,
      counter,
    );
    expect(result.observation).toContain("14");
    expect(result.sources).toHaveLength(1);
    expect(result.sources[0].id).toBe(calcSourceId(1));
  });

  it("rejects process.exit(1) safely without throwing", async () => {
    const counter = { n: 0 };
    const result = await executeTool(
      { kind: "tool", thought: "", tool: "calculate", args: { expression: "process.exit(1)" } },
      providers,
      counter,
    );
    expect(result.sources).toHaveLength(0);
  });

  it("rejects non-arithmetic safely without throwing", async () => {
    const counter = { n: 0 };
    const result = await executeTool(
      { kind: "tool", thought: "", tool: "calculate", args: { expression: "alert('xss')" } },
      providers,
      counter,
    );
    expect(result.sources).toHaveLength(0);
  });

  it("handles numeric separators: 108_000_000_000 / 2_920_000_000_000", async () => {
    const counter = { n: 0 };
    const result = await executeTool(
      {
        kind: "tool",
        thought: "",
        tool: "calculate",
        args: { expression: "108_000_000_000 / 2_920_000_000_000" },
      },
      providers,
      counter,
    );
    expect(result.sources).toHaveLength(1);
    const val = parseFloat(result.observation.split("=")[1] ?? "");
    expect(val).toBeCloseTo(0.03699, 3);
  });

  it("increments calc counter across calls", async () => {
    const counter = { n: 0 };
    await executeTool(
      { kind: "tool", thought: "", tool: "calculate", args: { expression: "1+1" } },
      providers,
      counter,
    );
    await executeTool(
      { kind: "tool", thought: "", tool: "calculate", args: { expression: "2+2" } },
      providers,
      counter,
    );
    expect(counter.n).toBe(2);
  });
});

describe("tools - get_financial_data", () => {
  it("yields a 'fin' source", async () => {
    const counter = { n: 0 };
    const result = await executeTool(
      { kind: "tool", thought: "", tool: "get_financial_data", args: { ticker: "AAPL" } },
      providers,
      counter,
    );
    expect(result.sources).toHaveLength(1);
    expect(result.sources[0].id).toBe(FINANCIAL_SOURCE_ID);
    expect(result.sources[0].kind).toBe("fundamental");
  });
});

describe("tools - get_price_history", () => {
  it("returns a price source with snippet", async () => {
    const counter = { n: 0 };
    const result = await executeTool(
      { kind: "tool", thought: "", tool: "get_price_history", args: { ticker: "AAPL", days: 30 } },
      providers,
      counter,
    );
    expect(result.sources).toHaveLength(1);
    expect(result.sources[0].kind).toBe("price");
  });
});

describe("tools - search_news", () => {
  it("returns news sources for AAPL", async () => {
    const counter = { n: 0 };
    const result = await executeTool(
      { kind: "tool", thought: "", tool: "search_news", args: { ticker: "AAPL", days: 60 } },
      providers,
      counter,
    );
    expect(result.sources.length).toBeGreaterThan(0);
    for (const s of result.sources) {
      expect(s.kind).toBe("news");
    }
  });
});

describe("tools - search_research_docs", () => {
  it("returns empty sources", async () => {
    const counter = { n: 0 };
    const result = await executeTool(
      { kind: "tool", thought: "", tool: "search_research_docs", args: { query: "apple earnings" } },
      providers,
      counter,
    );
    expect(result.sources).toHaveLength(0);
    expect(result.evidence).toHaveLength(0);
  });
});

describe("tools - unknown tool", () => {
  it("returns a well-formed ToolResult without throwing", async () => {
    const counter = { n: 0 };
    // Simulate an LLM hallucinating a tool name not in the union.
    const decision = {
      kind: "tool",
      thought: "",
      tool: "drop_database",
      args: {},
    } as unknown as Extract<AgentDecision, { kind: "tool" }>;

    const result = await executeTool(decision, providers, counter);
    expect(result.sources).toHaveLength(0);
    expect(result.evidence).toHaveLength(0);
    expect(result.observation).toContain("Unknown tool: drop_database");
  });
});

describe("tools - isAgentToolName", () => {
  it("accepts known names and rejects unknown / non-string values", () => {
    expect(isAgentToolName("calculate")).toBe(true);
    expect(isAgentToolName("get_financial_data")).toBe(true);
    expect(isAgentToolName("drop_database")).toBe(false);
    expect(isAgentToolName(42)).toBe(false);
    expect(isAgentToolName(null)).toBe(false);
  });
});
