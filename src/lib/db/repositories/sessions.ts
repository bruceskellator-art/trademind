import type { DB } from "@/lib/db/connection";
import type { AgentStep, ResearchSession, SessionStatus } from "@/lib/domain/types";

interface SessionRow {
  id: string;
  ticker: string;
  query: string;
  status: SessionStatus;
  agent_trace: string;
  mode: string;
  error: string | null;
  created_at: string;
  completed_at: string | null;
}

function rowToSession(row: SessionRow): ResearchSession {
  return {
    id: row.id,
    ticker: row.ticker,
    query: row.query,
    status: row.status,
    agentTrace: JSON.parse(row.agent_trace) as AgentStep[],
    mode: row.mode === "live" ? "live" : "demo",
    error: row.error,
    createdAt: row.created_at,
    completedAt: row.completed_at,
  };
}

export function insertSession(db: DB, session: ResearchSession): void {
  db.prepare(
    `INSERT INTO research_sessions
       (id, ticker, query, status, agent_trace, mode, error, created_at, completed_at)
     VALUES (@id, @ticker, @query, @status, @agentTrace, @mode, @error, @createdAt, @completedAt)`,
  ).run({
    id: session.id,
    ticker: session.ticker,
    query: session.query,
    status: session.status,
    agentTrace: JSON.stringify(session.agentTrace),
    mode: session.mode,
    error: session.error,
    createdAt: session.createdAt,
    completedAt: session.completedAt,
  });
}

export function updateSessionTrace(db: DB, id: string, trace: AgentStep[]): void {
  db.prepare(`UPDATE research_sessions SET agent_trace = ? WHERE id = ?`).run(
    JSON.stringify(trace),
    id,
  );
}

export function finalizeSession(
  db: DB,
  id: string,
  status: SessionStatus,
  completedAt: string,
  error: string | null = null,
): void {
  db.prepare(
    `UPDATE research_sessions SET status = ?, completed_at = ?, error = ? WHERE id = ?`,
  ).run(status, completedAt, error, id);
}

export function getSession(db: DB, id: string): ResearchSession | null {
  const row = db
    .prepare(`SELECT * FROM research_sessions WHERE id = ?`)
    .get(id) as SessionRow | undefined;
  return row ? rowToSession(row) : null;
}
