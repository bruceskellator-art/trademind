import type {
  AgentContext,
  AgentDecision,
  Evidence,
  GroundednessVerdict,
  LLMProvider,
  MemoDraft,
  MemoSynthesisInput,
} from "@/lib/providers/types";
import { getFixture } from "@/fixtures/registry";
import { makeFallbackFixture } from "@/fixtures/fallback";

export class DemoLLMProvider implements LLMProvider {
  async decideNextStep(ctx: AgentContext): Promise<AgentDecision> {
    const fixture = getFixture(ctx.ticker) ?? makeFallbackFixture(ctx.ticker);
    const { agentScript } = fixture;
    if (ctx.stepsTaken < agentScript.length) {
      return agentScript[ctx.stepsTaken];
    }
    return { kind: "final", thought: "I have enough to write the memo." };
  }

  async synthesizeMemo(input: MemoSynthesisInput): Promise<MemoDraft> {
    const fixture = getFixture(input.ticker) ?? makeFallbackFixture(input.ticker);
    const draft = fixture.memoDraft;
    // Deep copy so callers can't mutate the fixture
    return JSON.parse(JSON.stringify(draft)) as MemoDraft;
  }

  async judgeGroundedness(
    _claim: string,
    evidence: Evidence[],
  ): Promise<GroundednessVerdict> {
    const grounded = evidence.length > 0;
    return {
      grounded,
      reason: grounded
        ? "Evidence provided supports the claim."
        : "No evidence provided; claim cannot be verified.",
    };
  }
}
