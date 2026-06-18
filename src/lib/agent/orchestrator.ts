import type { AgentStep, AgentStepKind, FinancialSnapshot, Source } from "@/lib/domain/types";
import type {
  AgentContext,
  Evidence,
  FilingProvider,
  LLMProvider,
  MarketDataProvider,
  NewsProvider,
} from "@/lib/providers/types";
import { FINANCIAL_SOURCE_ID } from "@/lib/providers/sourceIds";
import { executeTool, type CalcCounter } from "@/lib/agent/tools";

const MAX_STEPS = 12;

export interface ResearchDeps {
  llm: LLMProvider;
  market: MarketDataProvider;
  news: NewsProvider;
  filing: FilingProvider;
  now?: () => string;
}

export interface ResearchResult {
  trace: AgentStep[];
  sources: Source[];
  evidence: Evidence[];
  snapshot: FinancialSnapshot;
}

function makeNow(deps: ResearchDeps): () => string {
  return deps.now ?? (() => new Date().toISOString());
}

function makeStep(
  index: number,
  kind: AgentStepKind,
  message: string,
  at: string,
  extras?: Partial<AgentStep>,
): AgentStep {
  return { index, kind, message, at, ...extras };
}

export async function runAgentLoop(
  ticker: string,
  query: string,
  deps: ResearchDeps,
  onStep?: (step: AgentStep) => void,
): Promise<ResearchResult> {
  const getNow = makeNow(deps);
  const trace: AgentStep[] = [];
  const sourcesMap = new Map<string, Source>();
  const evidence: Evidence[] = [];
  const observations: string[] = [];
  const calcCounter: CalcCounter = { n: 0 };

  // Stuck detection: signature → count of times seen
  const seenSignatures = new Map<string, number>();

  let stepsTaken = 0;

  function emit(step: AgentStep): void {
    trace.push(step);
    onStep?.(step);
  }

  while (stepsTaken < MAX_STEPS) {
    const ctx: AgentContext = {
      ticker,
      query,
      observations: [...observations],
      stepsTaken,
    };

    const decision = await deps.llm.decideNextStep(ctx);

    if (decision.kind === "final") {
      emit(
        makeStep(trace.length, "final", decision.thought, getNow()),
      );
      break;
    }

    // Thought step
    emit(
      makeStep(trace.length, "thought", decision.thought, getNow()),
    );

    const signature = `${decision.tool}:${JSON.stringify(decision.args)}`;
    const seenCount = seenSignatures.get(signature) ?? 0;

    if (seenCount >= 2) {
      // Third identical call → force final
      emit(
        makeStep(
          trace.length,
          "final",
          "Detected repeated tool call; finalizing to avoid loop.",
          getNow(),
        ),
      );
      break;
    }

    if (seenCount === 1) {
      // Second identical call → inject nudge, skip execution
      seenSignatures.set(signature, 2);
      const nudge = "Already tried that; trying something else.";
      observations.push(nudge);
      emit(
        makeStep(trace.length, "observation", nudge, getNow()),
      );
      stepsTaken++;
      continue;
    }

    // First time seeing this signature — execute normally
    seenSignatures.set(signature, 1);

    const toolStart = Date.now();
    emit(
      makeStep(trace.length, "tool_call", `Using tool: ${decision.tool}`, getNow(), {
        tool: decision.tool,
        toolArgs: decision.args,
      }),
    );

    const result = await executeTool(decision, deps, calcCounter);

    const durationMs = Date.now() - toolStart;

    // Merge sources (dedup by id)
    for (const src of result.sources) {
      if (!sourcesMap.has(src.id)) {
        sourcesMap.set(src.id, src);
      }
    }

    // Accumulate evidence (no dedup required)
    for (const ev of result.evidence) {
      evidence.push(ev);
    }

    observations.push(result.observation);
    emit(
      makeStep(trace.length, "observation", result.observation, getNow(), { durationMs }),
    );

    stepsTaken++;
  }

  // If loop ended without a final step (MAX_STEPS hit), add one
  const lastStep = trace[trace.length - 1];
  if (!lastStep || lastStep.kind !== "final") {
    emit(
      makeStep(
        trace.length,
        "final",
        "Maximum research steps reached; proceeding to memo synthesis.",
        getNow(),
      ),
    );
  }

  // Always fetch snapshot — fast in demo mode, and ensures it's available for memo
  const snapshot = await deps.market.getSnapshot(ticker);

  // Ensure fin source is present
  if (!sourcesMap.has(FINANCIAL_SOURCE_ID)) {
    const snippet =
      `price=${snapshot.price}, pe=${snapshot.peRatio}, mktCap=${snapshot.marketCap}, ` +
      `rev_growth=${snapshot.revenueGrowthYoY}, gross_margin=${snapshot.grossMargin}, ` +
      `fcf=${snapshot.freeCashFlow}, 52wH=${snapshot.fiftyTwoWeekHigh}, 52wL=${snapshot.fiftyTwoWeekLow}`;
    sourcesMap.set(FINANCIAL_SOURCE_ID, {
      id: FINANCIAL_SOURCE_ID,
      title: `Financial Snapshot: ${ticker.toUpperCase()}`,
      url: null,
      date: snapshot.asOf,
      kind: "fundamental",
      snippet,
    });
    evidence.push({
      sourceId: FINANCIAL_SOURCE_ID,
      kind: "fundamental",
      text: snippet,
    });
  }

  return {
    trace,
    sources: [...sourcesMap.values()],
    evidence,
    snapshot,
  };
}
