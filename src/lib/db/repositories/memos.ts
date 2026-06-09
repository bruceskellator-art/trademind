import type { DB } from "@/lib/db/connection";
import type {
  FinancialSnapshot,
  InvestmentMemo,
  MemoPoint,
  Sentiment,
  Source,
} from "@/lib/domain/types";

interface MemoRow {
  id: string;
  session_id: string;
  ticker: string;
  company_name: string;
  sector: string | null;
  summary: string;
  bull_case: string;
  bear_case: string;
  key_risks: string;
  financial_snapshot: string;
  overall_sentiment: Sentiment;
  confidence_score: number;
  uncertainty_flags: string;
  sources: string;
  mode: string;
  created_at: string;
}

function rowToMemo(row: MemoRow): InvestmentMemo {
  return {
    id: row.id,
    sessionId: row.session_id,
    ticker: row.ticker,
    companyName: row.company_name,
    sector: row.sector,
    summary: row.summary,
    bullCase: JSON.parse(row.bull_case) as MemoPoint[],
    bearCase: JSON.parse(row.bear_case) as MemoPoint[],
    keyRisks: JSON.parse(row.key_risks) as MemoPoint[],
    financialSnapshot: JSON.parse(row.financial_snapshot) as FinancialSnapshot,
    overallSentiment: row.overall_sentiment,
    confidenceScore: row.confidence_score,
    uncertaintyFlags: JSON.parse(row.uncertainty_flags) as string[],
    sources: JSON.parse(row.sources) as Source[],
    mode: row.mode === "live" ? "live" : "demo",
    createdAt: row.created_at,
  };
}

export function insertMemo(db: DB, memo: InvestmentMemo): void {
  db.prepare(
    `INSERT INTO investment_memos
       (id, session_id, ticker, company_name, sector, summary, bull_case, bear_case,
        key_risks, financial_snapshot, overall_sentiment, confidence_score,
        uncertainty_flags, sources, mode, created_at)
     VALUES (@id, @sessionId, @ticker, @companyName, @sector, @summary, @bullCase,
        @bearCase, @keyRisks, @financialSnapshot, @overallSentiment, @confidenceScore,
        @uncertaintyFlags, @sources, @mode, @createdAt)`,
  ).run({
    id: memo.id,
    sessionId: memo.sessionId,
    ticker: memo.ticker,
    companyName: memo.companyName,
    sector: memo.sector,
    summary: memo.summary,
    bullCase: JSON.stringify(memo.bullCase),
    bearCase: JSON.stringify(memo.bearCase),
    keyRisks: JSON.stringify(memo.keyRisks),
    financialSnapshot: JSON.stringify(memo.financialSnapshot),
    overallSentiment: memo.overallSentiment,
    confidenceScore: memo.confidenceScore,
    uncertaintyFlags: JSON.stringify(memo.uncertaintyFlags),
    sources: JSON.stringify(memo.sources),
    mode: memo.mode,
    createdAt: memo.createdAt,
  });
}

export function getMemo(db: DB, id: string): InvestmentMemo | null {
  const row = db
    .prepare(`SELECT * FROM investment_memos WHERE id = ?`)
    .get(id) as MemoRow | undefined;
  return row ? rowToMemo(row) : null;
}

export function getMemoBySession(db: DB, sessionId: string): InvestmentMemo | null {
  const row = db
    .prepare(`SELECT * FROM investment_memos WHERE session_id = ? ORDER BY created_at DESC LIMIT 1`)
    .get(sessionId) as MemoRow | undefined;
  return row ? rowToMemo(row) : null;
}

export interface MemoFilter {
  ticker?: string;
  sentiment?: Sentiment;
  limit?: number;
}

export function listMemos(db: DB, filter: MemoFilter = {}): InvestmentMemo[] {
  const clauses: string[] = [];
  const params: Record<string, unknown> = {};
  if (filter.ticker) {
    clauses.push("ticker = @ticker");
    params.ticker = filter.ticker.toUpperCase();
  }
  if (filter.sentiment) {
    clauses.push("overall_sentiment = @sentiment");
    params.sentiment = filter.sentiment;
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const limit = Math.min(Math.max(filter.limit ?? 50, 1), 200);
  const rows = db
    .prepare(`SELECT * FROM investment_memos ${where} ORDER BY created_at DESC LIMIT ${limit}`)
    .all(params) as MemoRow[];
  return rows.map(rowToMemo);
}

export function latestMemoForTicker(db: DB, ticker: string): InvestmentMemo | null {
  const row = db
    .prepare(
      `SELECT * FROM investment_memos WHERE ticker = ? ORDER BY created_at DESC LIMIT 1`,
    )
    .get(ticker.toUpperCase()) as MemoRow | undefined;
  return row ? rowToMemo(row) : null;
}
