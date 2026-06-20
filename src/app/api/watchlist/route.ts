import { z } from "zod";
import { ok, fail } from "@/lib/api/respond";
import { getSeededDb } from "@/lib/db/index";
import { listWatchlist, addToWatchlist } from "@/lib/db/repositories/watchlist";
import { latestMemoForTicker } from "@/lib/db/repositories/memos";
import type { InvestmentMemo } from "@/lib/domain/types";

type LatestMemoSummary = {
  sentiment: InvestmentMemo["overallSentiment"];
  confidenceScore: number;
  summary: string;
  memoId: string;
  createdAt: string;
} | null;

const postBodySchema = z.object({
  ticker: z.string().min(1).max(6),
});

export async function GET(): Promise<Response> {
  const db = getSeededDb();
  const entries = listWatchlist(db);
  const enriched = entries.map((entry) => {
    const memo = latestMemoForTicker(db, entry.ticker);
    const latest: LatestMemoSummary = memo
      ? {
          sentiment: memo.overallSentiment,
          confidenceScore: memo.confidenceScore,
          summary: memo.summary,
          memoId: memo.id,
          createdAt: memo.createdAt,
        }
      : null;
    return { ...entry, latest };
  });
  return ok(enriched);
}

export async function POST(request: Request): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail("Invalid JSON body", 400);
  }

  const parsed = postBodySchema.safeParse(body);
  if (!parsed.success) {
    return fail(parsed.error.errors[0]?.message ?? "Invalid request", 400);
  }

  const ticker = parsed.data.ticker.toUpperCase();
  const db = getSeededDb();
  addToWatchlist(db, { ticker, addedAt: new Date().toISOString(), note: null });
  return ok({ ticker });
}
