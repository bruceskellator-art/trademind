import type {
  Filing,
  FinancialSnapshot,
  NewsArticle,
  PricePoint,
} from "@/lib/domain/types";
import type { AgentDecision, MemoDraft } from "@/lib/providers/types";

/**
 * A complete, deterministic fixture for one company. Powers demo mode end-to-end:
 * the data providers read snapshot/news/filing/priceHistory, while the demo LLM
 * replays `agentScript` (the ReAct trace) and returns `memoDraft` for synthesis.
 */
export interface CompanyFixture {
  ticker: string;
  companyName: string;
  sector: string;
  /** Lowercased names/aliases that resolve to this ticker (e.g. "apple"). */
  aliases: string[];
  snapshot: FinancialSnapshot;
  /** Daily closes, oldest first, covering at least 120 days. */
  priceHistory: PricePoint[];
  news: NewsArticle[];
  filing: Filing;
  /** Ordered ReAct decisions ending in a `final` decision. */
  agentScript: AgentDecision[];
  /** Memo content the demo LLM returns for synthesis (pre-groundedness-gate). */
  memoDraft: MemoDraft;
}

export type FixtureRegistry = Record<string, CompanyFixture>;
