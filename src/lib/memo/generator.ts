import type { InvestmentMemo, MemoPoint, RunMode, Source } from "@/lib/domain/types";
import type { Evidence, LLMProvider } from "@/lib/providers/types";
import type { ResearchResult } from "@/lib/agent/orchestrator";
import type { Prediction } from "@/lib/domain/types";
import { gatePoints } from "@/lib/memo/groundedness";
import { computeConfidence } from "@/lib/memo/score";
import { buildPredictions } from "@/lib/analysis/predictions";
import { newId } from "@/lib/id";
import { FINANCIAL_SOURCE_ID, PRICE_SOURCE_ID } from "@/lib/providers/sourceIds";

export interface GenerateMemoInput {
  sessionId: string;
  ticker: string;
  query: string;
  result: ResearchResult;
  llm: LLMProvider;
  mode: RunMode;
  now: string;
}

export interface GenerateMemoOutput {
  memo: InvestmentMemo;
  predictions: Prediction[];
}

// Snapshot fields that may be null — flag absence as data gaps
const SNAPSHOT_NULL_FLAGS: Array<{ field: keyof typeof emptySnapshot; label: string }> = [
  { field: "peRatio", label: "P/E ratio" },
  { field: "revenueGrowthYoY", label: "revenue growth" },
  { field: "grossMargin", label: "gross margin" },
  { field: "freeCashFlow", label: "free cash flow" },
  { field: "marketCap", label: "market cap" },
];

// Needed only for the type reference above; never instantiated
const emptySnapshot = {
  peRatio: null as null,
  revenueGrowthYoY: null as null,
  grossMargin: null as null,
  freeCashFlow: null as null,
  marketCap: null as null,
};

export async function generateMemo(
  input: GenerateMemoInput,
): Promise<GenerateMemoOutput> {
  const { sessionId, ticker, query, result, llm, mode, now } = input;
  const { sources, evidence, snapshot } = result;

  // Synthesize the draft
  const draft = await llm.synthesizeMemo({
    ticker,
    query,
    snapshot,
    sources,
    evidence,
  });

  // Build evidence lookup by sourceId for the groundedness gate
  const evidenceById = new Map<string, Evidence>();
  for (const ev of evidence) {
    evidenceById.set(ev.sourceId, ev);
  }

  // Build the set of source IDs that were actually gathered by the agent
  const gatheredSourceIds = new Set(sources.map((s) => s.id));

  // Strip dangling sourceIds (referenced in draft but not gathered) BEFORE gating.
  // This is essential to the anti-hallucination guarantee: stripping after the gate
  // could leave a "kept" point citing nothing. Stripping first means points that lose
  // all their citations become empty-sourceIds points, which gatePoints then demotes.
  function stripDangling(points: MemoPoint[]): MemoPoint[] {
    return points.map((p) => ({
      ...p,
      sourceIds: p.sourceIds.filter((sid) => gatheredSourceIds.has(sid)),
    }));
  }

  // Gate all three point lists — strip dangling refs first, then gate.
  const judge = (claim: string, ev: Evidence[]) => llm.judgeGroundedness(claim, ev);

  const [bullGated, bearGated, riskGated] = await Promise.all([
    gatePoints(stripDangling(draft.bullCase), evidenceById, judge),
    gatePoints(stripDangling(draft.bearCase), evidenceById, judge),
    gatePoints(stripDangling(draft.keyRisks), evidenceById, judge),
  ]);

  const keptBull = bullGated.kept;
  const keptBear = bearGated.kept;
  const keptRisks = riskGated.kept;

  const rawUncertaintyFlags = [
    ...bullGated.uncertaintyFlags,
    ...bearGated.uncertaintyFlags,
    ...riskGated.uncertaintyFlags,
  ];

  // Data-gap flags for null snapshot fields
  for (const { field, label } of SNAPSHOT_NULL_FLAGS) {
    if (snapshot[field] === null) {
      rawUncertaintyFlags.push(
        `Data gap: ${label} is unavailable for ${ticker.toUpperCase()}.`,
      );
    }
  }

  // Dedupe uncertainty flags (LOW-8) while preserving first-seen order.
  const uncertaintyFlags = [...new Set(rawUncertaintyFlags)];

  // Collect all source IDs referenced by kept points
  const keptAllPoints: MemoPoint[] = [...keptBull, ...keptBear, ...keptRisks];
  const referencedSourceIds = new Set<string>();
  for (const point of keptAllPoints) {
    for (const sid of point.sourceIds) {
      referencedSourceIds.add(sid);
    }
  }
  // Always include fundamental and price sources
  referencedSourceIds.add(FINANCIAL_SOURCE_ID);
  referencedSourceIds.add(PRICE_SOURCE_ID);

  // Filter sources: keep only referenced ones
  const filteredSources = sources.filter((s) => referencedSourceIds.has(s.id));

  const proposedPointCount =
    draft.bullCase.length + draft.bearCase.length + draft.keyRisks.length;
  const keptPointCount = keptBull.length + keptBear.length + keptRisks.length;

  const confidenceScore = computeConfidence({
    snapshot,
    sources: filteredSources,
    keptPointCount,
    proposedPointCount,
  });

  const memoId = newId();

  const memo: InvestmentMemo = {
    id: memoId,
    sessionId,
    ticker: ticker.toUpperCase(),
    companyName: draft.companyName,
    sector: draft.sector,
    summary: draft.summary,
    bullCase: keptBull,
    bearCase: keptBear,
    keyRisks: keptRisks,
    financialSnapshot: snapshot,
    overallSentiment: draft.overallSentiment,
    confidenceScore,
    uncertaintyFlags,
    sources: filteredSources,
    mode,
    createdAt: now,
  };

  const predictions = buildPredictions(memo, now);

  return { memo, predictions };
}
