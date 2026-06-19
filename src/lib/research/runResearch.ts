import type { AgentStep, InvestmentMemo, ResearchSession } from "@/lib/domain/types";
import type { DB } from "@/lib/db/connection";
import { insertSession, updateSessionTrace, finalizeSession, getSession } from "@/lib/db/repositories/sessions";
import { insertMemo } from "@/lib/db/repositories/memos";
import { insertPrediction } from "@/lib/db/repositories/predictions";
import { makeProviders } from "@/lib/providers/factory";
import { appMode } from "@/lib/config";
import { newId } from "@/lib/id";
import { runAgentLoop } from "@/lib/agent/orchestrator";
import { generateMemo } from "@/lib/memo/generator";

export interface RunResearchResult {
  session: ResearchSession;
  memo: InvestmentMemo;
}

export interface RunResearchOptions {
  onStep?: (step: AgentStep) => void;
  now?: string;
}

export async function runResearch(
  db: DB,
  query: string,
  opts?: RunResearchOptions,
): Promise<RunResearchResult> {
  const providers = makeProviders();
  const mode = appMode();
  const now = opts?.now ?? new Date().toISOString();

  const matches = await providers.market.resolveSymbol(query);
  const ticker = matches[0]?.ticker ?? query.trim().toUpperCase();

  const sessionId = newId();
  const session: ResearchSession = {
    id: sessionId,
    ticker,
    query,
    status: "running",
    agentTrace: [],
    mode,
    error: null,
    createdAt: now,
    completedAt: null,
  };
  insertSession(db, session);

  try {
    const result = await runAgentLoop(ticker, query, providers, (step) => {
      opts?.onStep?.(step);
    });

    updateSessionTrace(db, sessionId, result.trace);

    const { memo, predictions } = await generateMemo({
      sessionId,
      ticker,
      query,
      result,
      llm: providers.llm,
      mode,
      now,
    });

    insertMemo(db, memo);
    for (const p of predictions) {
      insertPrediction(db, p);
    }

    const completedAt = opts?.now ?? new Date().toISOString();
    // Guard finalization so a finalize throw doesn't cascade into the catch
    // block and re-mark an already-successful run as "failed".
    try {
      finalizeSession(db, sessionId, "complete", completedAt);
    } catch (finalizeErr) {
      const msg =
        finalizeErr instanceof Error ? finalizeErr.message : String(finalizeErr);
      throw new Error(`Failed to finalize completed session ${sessionId}: ${msg}`);
    }

    const finalSession = getSession(db, sessionId);
    if (!finalSession) {
      throw new Error("session vanished after creation");
    }
    return { session: finalSession, memo };
  } catch (e) {
    const errMsg = e instanceof Error ? e.message : String(e);
    finalizeSession(db, sessionId, "failed", opts?.now ?? new Date().toISOString(), errMsg);
    throw e;
  }
}
