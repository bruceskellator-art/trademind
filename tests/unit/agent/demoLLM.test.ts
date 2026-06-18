import { describe, it, expect } from "vitest";
import { DemoLLMProvider } from "@/lib/providers/demo/DemoLLMProvider";
import { getFixture } from "@/fixtures/registry";

describe("DemoLLMProvider", () => {
  const llm = new DemoLLMProvider();
  const fixture = getFixture("AAPL")!;

  it("replays agentScript in order for AAPL", async () => {
    for (let i = 0; i < fixture.agentScript.length; i++) {
      const decision = await llm.decideNextStep({
        ticker: "AAPL",
        query: "research apple",
        observations: [],
        stepsTaken: i,
      });
      expect(decision).toEqual(fixture.agentScript[i]);
    }
  });

  it("returns final past the end of agentScript", async () => {
    const decision = await llm.decideNextStep({
      ticker: "AAPL",
      query: "research apple",
      observations: [],
      stepsTaken: fixture.agentScript.length + 5,
    });
    expect(decision.kind).toBe("final");
  });

  it("synthesizeMemo returns AAPL draft", async () => {
    const draft = await llm.synthesizeMemo({
      ticker: "AAPL",
      query: "research apple",
      snapshot: fixture.snapshot,
      sources: [],
      evidence: [],
    });
    expect(draft.companyName).toBe(fixture.memoDraft.companyName);
  });

  it("synthesizeMemo returns a copy (mutating result does not change fixture)", async () => {
    const draft1 = await llm.synthesizeMemo({
      ticker: "AAPL",
      query: "research apple",
      snapshot: fixture.snapshot,
      sources: [],
      evidence: [],
    });
    (draft1 as { companyName: string }).companyName = "MUTATED";
    const draft2 = await llm.synthesizeMemo({
      ticker: "AAPL",
      query: "research apple",
      snapshot: fixture.snapshot,
      sources: [],
      evidence: [],
    });
    expect(draft2.companyName).toBe(fixture.memoDraft.companyName);
  });

  it("judgeGroundedness returns grounded=true when evidence non-empty", async () => {
    const verdict = await llm.judgeGroundedness("test claim", [
      { sourceId: "fin", kind: "fundamental", text: "some data" },
    ]);
    expect(verdict.grounded).toBe(true);
  });

  it("judgeGroundedness returns grounded=false when evidence empty", async () => {
    const verdict = await llm.judgeGroundedness("test claim", []);
    expect(verdict.grounded).toBe(false);
  });
});
