/**
 * Core domain types for TradeMind.
 * These are the stable contracts shared across the agent, memo generator,
 * persistence, API, and UI. See docs/specs/2026-06-25-trademind-comprehensive-spec.md.
 */

export type Sentiment = "bullish" | "neutral" | "bearish";

export type RunMode = "demo" | "live";

export type SourceKind =
  | "price"
  | "fundamental"
  | "news"
  | "filing"
  | "calculation";

export interface Source {
  /** Stable within a memo; referenced by MemoPoint.sourceIds. */
  id: string;
  title: string;
  url: string | null;
  date: string | null;
  kind: SourceKind;
  /** The exact evidence snippet used to support claims. */
  snippet: string;
}

export interface MemoPoint {
  point: string;
  /** 0..1 */
  confidence: number;
  /** Must be non-empty for any stated fact. */
  sourceIds: string[];
}

export interface FinancialSnapshot {
  price: number;
  currency: string;
  marketCap: number | null;
  peRatio: number | null;
  revenueGrowthYoY: number | null;
  grossMargin: number | null;
  freeCashFlow: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  asOf: string;
}

export interface PricePoint {
  date: string;
  close: number;
}

export interface NewsArticle {
  id: string;
  title: string;
  url: string | null;
  source: string;
  publishedAt: string;
  snippet: string;
}

export type FilingKind = "10-K" | "10-Q" | "8-K";

export interface Filing {
  ticker: string;
  kind: FilingKind;
  filedAt: string;
  url: string | null;
  text: string;
}

export interface InvestmentMemo {
  id: string;
  sessionId: string;
  ticker: string;
  companyName: string;
  sector: string | null;
  summary: string;
  bullCase: MemoPoint[];
  bearCase: MemoPoint[];
  keyRisks: MemoPoint[];
  financialSnapshot: FinancialSnapshot;
  overallSentiment: Sentiment;
  /** 0..1 */
  confidenceScore: number;
  uncertaintyFlags: string[];
  sources: Source[];
  mode: RunMode;
  createdAt: string;
}

export type AgentStepKind = "thought" | "tool_call" | "observation" | "final";

export interface AgentStep {
  index: number;
  kind: AgentStepKind;
  /** Human-readable narration shown in the live trace. */
  message: string;
  tool?: string;
  toolArgs?: Record<string, unknown>;
  durationMs?: number;
  at: string;
}

export type SessionStatus = "running" | "complete" | "failed";

export interface ResearchSession {
  id: string;
  ticker: string;
  query: string;
  status: SessionStatus;
  agentTrace: AgentStep[];
  mode: RunMode;
  error: string | null;
  createdAt: string;
  completedAt: string | null;
}

export type PredictionDirection = "up" | "down" | "flat";

export interface Prediction {
  id: string;
  memoId: string;
  ticker: string;
  predictionType: string;
  predictedValue: PredictionDirection;
  baselinePrice: number | null;
  confidence: number;
  horizonDays: number;
  madeAt: string;
  evaluateAt: string;
  evaluatedAt: string | null;
  actualValue: PredictionDirection | null;
  actualPrice: number | null;
  wasCorrect: boolean | null;
}

export interface CalibrationBucket {
  /** Bucket lower bound, e.g. 0.6 for the 60–70% bucket. */
  lowerBound: number;
  upperBound: number;
  /** Mean predicted confidence within the bucket. */
  meanConfidence: number;
  /** Observed fraction correct. */
  observedAccuracy: number;
  count: number;
}

export interface CalibrationReport {
  buckets: CalibrationBucket[];
  totalEvaluated: number;
  overallAccuracy: number;
  /** Brier score (lower is better), null if no resolved predictions. */
  brierScore: number | null;
}

export interface WatchlistEntry {
  ticker: string;
  addedAt: string;
  note: string | null;
}

/** Standard API response envelope. */
export interface ApiResponse<T> {
  ok: boolean;
  data: T | null;
  error: string | null;
  meta?: Record<string, unknown>;
}
