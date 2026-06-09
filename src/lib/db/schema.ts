/**
 * SQLite schema for TradeMind. Applied idempotently on first connection.
 * See docs/specs/2026-06-25-trademind-comprehensive-spec.md §4.
 */
export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS research_sessions (
  id            TEXT PRIMARY KEY,
  ticker        TEXT NOT NULL,
  query         TEXT NOT NULL,
  status        TEXT NOT NULL CHECK (status IN ('running','complete','failed')),
  agent_trace   TEXT NOT NULL DEFAULT '[]',
  mode          TEXT NOT NULL,
  error         TEXT,
  created_at    TEXT NOT NULL,
  completed_at  TEXT
);

CREATE TABLE IF NOT EXISTS investment_memos (
  id                 TEXT PRIMARY KEY,
  session_id         TEXT NOT NULL REFERENCES research_sessions(id),
  ticker             TEXT NOT NULL,
  company_name       TEXT NOT NULL,
  sector             TEXT,
  summary            TEXT NOT NULL,
  bull_case          TEXT NOT NULL,
  bear_case          TEXT NOT NULL,
  key_risks          TEXT NOT NULL,
  financial_snapshot TEXT NOT NULL,
  overall_sentiment  TEXT NOT NULL CHECK (overall_sentiment IN ('bullish','neutral','bearish')),
  confidence_score   REAL NOT NULL,
  uncertainty_flags  TEXT NOT NULL DEFAULT '[]',
  sources            TEXT NOT NULL,
  mode               TEXT NOT NULL,
  created_at         TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_memos_ticker ON investment_memos(ticker);
CREATE INDEX IF NOT EXISTS idx_memos_created ON investment_memos(created_at);

CREATE TABLE IF NOT EXISTS predictions (
  id              TEXT PRIMARY KEY,
  memo_id         TEXT NOT NULL REFERENCES investment_memos(id),
  ticker          TEXT NOT NULL,
  prediction_type TEXT NOT NULL,
  predicted_value TEXT NOT NULL,
  baseline_price  REAL,
  confidence      REAL NOT NULL,
  horizon_days    INTEGER NOT NULL,
  made_at         TEXT NOT NULL,
  evaluate_at     TEXT NOT NULL,
  evaluated_at    TEXT,
  actual_value    TEXT,
  actual_price    REAL,
  was_correct     INTEGER
);
CREATE INDEX IF NOT EXISTS idx_pred_evaluate ON predictions(evaluate_at);

CREATE TABLE IF NOT EXISTS watchlist (
  ticker    TEXT PRIMARY KEY,
  added_at  TEXT NOT NULL,
  note      TEXT
);

CREATE TABLE IF NOT EXISTS llm_calls (
  id            TEXT PRIMARY KEY,
  session_id    TEXT REFERENCES research_sessions(id),
  purpose       TEXT NOT NULL,
  model         TEXT NOT NULL,
  input_tokens  INTEGER,
  output_tokens INTEGER,
  latency_ms    INTEGER,
  cost_usd      REAL,
  called_at     TEXT NOT NULL
);
`;
