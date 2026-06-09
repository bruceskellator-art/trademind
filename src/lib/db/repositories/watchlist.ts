import type { DB } from "@/lib/db/connection";
import type { WatchlistEntry } from "@/lib/domain/types";

interface WatchlistRow {
  ticker: string;
  added_at: string;
  note: string | null;
}

export function addToWatchlist(db: DB, entry: WatchlistEntry): void {
  db.prepare(
    `INSERT INTO watchlist (ticker, added_at, note)
     VALUES (@ticker, @addedAt, @note)
     ON CONFLICT(ticker) DO UPDATE SET note = excluded.note`,
  ).run({
    ticker: entry.ticker.toUpperCase(),
    addedAt: entry.addedAt,
    note: entry.note,
  });
}

export function removeFromWatchlist(db: DB, ticker: string): void {
  db.prepare(`DELETE FROM watchlist WHERE ticker = ?`).run(ticker.toUpperCase());
}

export function listWatchlist(db: DB): WatchlistEntry[] {
  const rows = db
    .prepare(`SELECT * FROM watchlist ORDER BY added_at DESC`)
    .all() as WatchlistRow[];
  return rows.map((r) => ({ ticker: r.ticker, addedAt: r.added_at, note: r.note }));
}

export function isWatched(db: DB, ticker: string): boolean {
  const row = db
    .prepare(`SELECT 1 FROM watchlist WHERE ticker = ?`)
    .get(ticker.toUpperCase());
  return row !== undefined;
}
