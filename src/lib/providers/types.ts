import type {
  Filing,
  FilingKind,
  FinancialSnapshot,
  MemoPoint,
  NewsArticle,
  PricePoint,
  Sentiment,
  Source,
} from "@/lib/domain/types";

/** A company-symbol match when resolving a free-text query to a ticker. */
export interface SymbolMatch {
  ticker: string;
  name: string;
  /** 0..1 match confidence used to pick the best candidate. */
  score: number;
}

export interface MarketDataProvider {
  resolveSymbol(query: string): Promise<SymbolMatch[]>;
  getSnapshot(ticker: string): Promise<FinancialSnapshot>;
  getPriceHistory(ticker: string, days: number): Promise<PricePoint[]>;
  /** Latest close at or before the given ISO date (for prediction scoring). */
  getPriceAt(ticker: string, isoDate: string): Promise<number | null>;
}

export interface NewsProvider {
  search(ticker: string, days: number): Promise<NewsArticle[]>;
}

export interface FilingProvider {
  latest(ticker: string, kind: FilingKind): Promise<Filing | null>;
}

/* ── Agent / LLM contracts ─────────────────────────────────────────────────── */

export type AgentToolName =
  | "get_financial_data"
  | "get_price_history"
  | "search_news"
  | "fetch_filing"
  | "search_research_docs"
  | "calculate";

export interface AgentContext {
  ticker: string;
  query: string;
  /** Narrated observations the agent has accumulated so far. */
  observations: string[];
  /** Number of tool calls already taken. */
  stepsTaken: number;
}

export type AgentDecision =
  | {
      kind: "tool";
      thought: string;
      tool: AgentToolName;
      args: Record<string, unknown>;
    }
  | { kind: "final"; thought: string };

/** Evidence passed to memo synthesis and the groundedness judge. */
export interface Evidence {
  sourceId: string;
  kind: Source["kind"];
  text: string;
}

/** Memo content produced by the LLM, before groundedness gating + scoring. */
export interface MemoDraft {
  companyName: string;
  sector: string | null;
  summary: string;
  bullCase: MemoPoint[];
  bearCase: MemoPoint[];
  keyRisks: MemoPoint[];
  overallSentiment: Sentiment;
}

export interface MemoSynthesisInput {
  ticker: string;
  query: string;
  snapshot: FinancialSnapshot;
  sources: Source[];
  evidence: Evidence[];
}

export interface GroundednessVerdict {
  /** True when the claim is supported by the supplied evidence. */
  grounded: boolean;
  reason: string;
}

export interface LLMProvider {
  /** One ReAct step: pick the next tool or finalize. */
  decideNextStep(ctx: AgentContext): Promise<AgentDecision>;
  /** Synthesize structured memo content from gathered evidence. */
  synthesizeMemo(input: MemoSynthesisInput): Promise<MemoDraft>;
  /** LLM-as-judge: is this claim supported by its cited evidence? */
  judgeGroundedness(claim: string, evidence: Evidence[]): Promise<GroundednessVerdict>;
}
