export const dynamic = "force-dynamic";

import Link from "next/link";
import { getSeededDb } from "@/lib/db/index";
import { listMemos } from "@/lib/db/repositories/memos";
import { SentimentBadge } from "@/components/ui";
import { MemoFilters } from "@/components/memos/MemoFilters";
import type { Sentiment } from "@/lib/domain/types";

interface MemosPageProps {
  searchParams: Promise<{ ticker?: string; sentiment?: string }>;
}

export default async function MemosPage({ searchParams }: MemosPageProps) {
  const { ticker, sentiment } = await searchParams;
  const db = getSeededDb();

  const validSentiments: Sentiment[] = ["bullish", "neutral", "bearish"];
  const sentimentFilter = validSentiments.includes(sentiment as Sentiment)
    ? (sentiment as Sentiment)
    : undefined;

  const memos = listMemos(db, {
    ticker: ticker?.toUpperCase(),
    sentiment: sentimentFilter,
    limit: 50,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
        <h1 className="text-2xl font-semibold text-text">Memos</h1>
        <MemoFilters />
      </div>

      {memos.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface-2 px-5 py-12 text-center">
          <p className="text-sm text-muted">No memos match your filters.</p>
          <Link href="/memos" className="mt-2 block text-sm text-accent hover:underline">
            Clear filters
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-border rounded-lg border border-border bg-surface overflow-hidden">
          {memos.map((memo) => (
            <Link
              key={memo.id}
              href={`/memo/${memo.id}`}
              className="flex items-center justify-between px-5 py-4 hover:bg-surface-2 transition-colors duration-[120ms] gap-4"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-sm font-semibold text-text shrink-0">
                  {memo.ticker}
                </span>
                <span className="text-sm text-muted truncate">{memo.companyName}</span>
                {memo.sector && (
                  <span className="hidden sm:inline text-xs text-subtle truncate">
                    {memo.sector}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <SentimentBadge sentiment={memo.overallSentiment} />
                <span className="text-xs text-subtle font-mono tnum">
                  {Math.round(memo.confidenceScore * 100)}%
                </span>
                <span className="text-xs text-subtle">
                  {new Date(memo.createdAt).toLocaleDateString()}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
