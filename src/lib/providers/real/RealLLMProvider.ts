import Anthropic from "@anthropic-ai/sdk";
import type {
  AgentContext,
  AgentDecision,
  Evidence,
  GroundednessVerdict,
  LLMProvider,
  MemoDraft,
  MemoSynthesisInput,
} from "@/lib/providers/types";
import { ANTHROPIC_MODELS } from "@/lib/config";
import { isAgentToolName } from "@/lib/agent/tools";

/**
 * Extract the FIRST balanced top-level JSON object from arbitrary model output.
 * Uses a brace-depth scanner so trailing prose, code fences, or multiple objects
 * don't break parsing. String contents are skipped so braces inside strings are
 * not miscounted. Returns null when no balanced object is present.
 */
export function extractJsonObject(text: string): string | null {
  const start = text.indexOf("{");
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < text.length; i++) {
    const ch = text[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        return text.slice(start, i + 1);
      }
    }
  }

  return null;
}

export class RealLLMProvider implements LLMProvider {
  private readonly client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  private async completeJSON<T>(
    model: string,
    system: string,
    user: string,
  ): Promise<T> {
    const msg = await this.client.messages.create({
      model,
      max_tokens: 2048,
      system,
      messages: [{ role: "user", content: user }],
    });
    const text =
      msg.content.find(
        (b): b is Anthropic.TextBlock => b.type === "text",
      )?.text ?? "{}";
    const json = extractJsonObject(text);
    if (!json) throw new Error("No JSON object found in response");
    return JSON.parse(json) as T;
  }

  async decideNextStep(ctx: AgentContext): Promise<AgentDecision> {
    const system = `You are a financial research agent. Reply with a single JSON object matching this type:
{"kind":"tool","thought":"...","tool":"get_financial_data"|"get_price_history"|"search_news"|"fetch_filing"|"search_research_docs"|"calculate","args":{...}}
OR {"kind":"final","thought":"..."}
Available tools: get_financial_data, get_price_history, search_news, fetch_filing, search_research_docs, calculate.
Reply ONLY with a JSON object, no other text.`;
    const user = `Ticker: ${ctx.ticker}\nQuery: ${ctx.query}\nObservations so far:\n${ctx.observations.join("\n")}\nSteps taken: ${ctx.stepsTaken}\nDecide the next step.`;
    try {
      const decision = await this.completeJSON<AgentDecision>(
        ANTHROPIC_MODELS.primary,
        system,
        user,
      );
      if (decision.kind === "final") return decision;
      if (decision.kind === "tool" && isAgentToolName(decision.tool)) {
        return decision;
      }
      return {
        kind: "final",
        thought: "Model returned an invalid or unknown tool; finalizing.",
      };
    } catch {
      return { kind: "final", thought: "Error parsing decision; finalizing." };
    }
  }

  async synthesizeMemo(input: MemoSynthesisInput): Promise<MemoDraft> {
    const system = `You are a financial analyst. Synthesize the provided data into a JSON memo matching:
{"companyName":"...","sector":"..."|null,"summary":"...","bullCase":[{"point":"...","confidence":0.0,"sourceIds":["..."]}],"bearCase":[...],"keyRisks":[...],"overallSentiment":"bullish"|"neutral"|"bearish"}
Reply ONLY with a valid JSON object.`;
    const user = `Ticker: ${input.ticker}\nQuery: ${input.query}\nSnapshot: ${JSON.stringify(input.snapshot)}\nSources: ${JSON.stringify(input.sources)}\nEvidence: ${JSON.stringify(input.evidence)}`;
    const draft = await this.completeJSON<MemoDraft>(
      ANTHROPIC_MODELS.primary,
      system,
      user,
    );
    if (!draft.companyName || !draft.summary) {
      throw new Error("Invalid MemoDraft: missing required fields");
    }
    return draft;
  }

  async judgeGroundedness(
    claim: string,
    evidence: Evidence[],
  ): Promise<GroundednessVerdict> {
    const system = `You are a fact-checking judge. Determine if the claim is supported by the evidence.
Reply ONLY with JSON: {"grounded":true|false,"reason":"..."}`;
    const user = `Claim: ${claim}\nEvidence: ${JSON.stringify(evidence)}`;
    try {
      return await this.completeJSON<GroundednessVerdict>(
        ANTHROPIC_MODELS.judge,
        system,
        user,
      );
    } catch {
      return { grounded: false, reason: "Error evaluating groundedness." };
    }
  }
}
