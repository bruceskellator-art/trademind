export const dynamic = "force-dynamic";

import Link from "next/link";
import { getSeededDb } from "@/lib/db/index";
import { listMemos, latestMemoForTicker } from "@/lib/db/repositories/memos";
import { listWatchlist } from "@/lib/db/repositories/watchlist";
import { listResolvedPredictions } from "@/lib/db/repositories/predictions";
import { computeCalibration } from "@/lib/analysis/calibration";
import { SearchBar } from "@/components/search/SearchBar";
import { SentimentBadge, ConfidenceMeter, Card, CardBody } from "@/components/ui";
import type { InvestmentMemo, WatchlistEntry } from "@/lib/domain/types";

interface WatchlistCardData {
  entry: WatchlistEntry;
  memo: InvestmentMemo | null;
}

async function getPageData() {
  const db = getSeededDb();
  const entries = listWatchlist(db);
  const watchlist: WatchlistCardData[] = entries.map((entry) => ({
    entry,
    memo: latestMemoForTicker(db, entry.ticker),
  }));
  const recentMemos = listMemos(db, { limit: 6 });
  const calibration = computeCalibration(listResolvedPredictions(db));
  return { watchlist, recentMemos, calibration };
}

export default async function HomePage() {
  const { watchlist, recentMemos, calibration } = await getPageData();
  const accuracyPct = Math.round(calibration.overallAccuracy * 100);

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-16">
      <SearchBar />

      <section aria-label="Track record summary">
        <div className="rounded-lg bg-accent-subtle border border-border px-5 py-4">
          {calibration.totalEvaluated > 0 ? (
            <p className="text-sm text-text">
              TradeMind has been right{" "}
              <span className="font-mono tnum font-semibold text-accent">{accuracyPct}%</span>{" "}
              of the time across{" "}
              <span className="font-mono tnum font-semibold">{calibration.totalEvaluated}</span>{" "}
              resolved calls.{" "}
              <Link href="/track-record" className="text-accent hover:underline">
                See full track record →
              </Link>
            </p>
          ) : (
            <p className="text-sm text-muted">
              Track record building…{" "}
              <Link href="/track-record" className="text-accent hover:underline">
                Learn how we measure accuracy →
              </Link>
            </p>
          )}
        </div>
      </section>

      <section aria-label="Watchlist">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-text">Watchlist</h2>
          <Link href="/watchlist" className="text-sm text-accent hover:underline">Manage →</Link>
        </div>
        {watchlist.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface-2 px-5 py-8 text-center">
            <p className="text-sm text-muted">No stocks on your watchlist yet.</p>
            <p className="text-xs text-subtle mt-1">Search for a ticker above, then add it to your watchlist.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {watchlist.map(({ entry, memo }) => (
              <Card key={entry.ticker}>
                <CardBody>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-sm font-semibold text-text">{entry.ticker}</span>
                    {memo && <SentimentBadge sentiment={memo.overallSentiment} />}
                  </div>
                  {memo ? (
                    <>
                      <p className="text-sm text-muted mb-3">{memo.companyName}</p>
                      <ConfidenceMeter score={memo.confidenceScore} />
                      <Link href={`/memo/${memo.id}`} className="mt-3 block text-xs text-accent hover:underline">
                        View memo →
                      </Link>
                    </>
                  ) : (
                    <p className="text-sm text-subtle">Not researched yet</p>
                  )}
                </CardBody>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section aria-label="Recent memos">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-text">Recent memos</h2>
          <Link href="/memos" className="text-sm text-accent hover:underline">All memos →</Link>
        </div>
        {recentMemos.length === 0 ? (
          <p className="text-sm text-subtle">No memos yet. Research a stock to get started.</p>
        ) : (
          <div className="divide-y divide-border rounded-lg border border-border bg-surface overflow-hidden">
            {recentMemos.map((memo) => (
              <Link
                key={memo.id}
                href={`/memo/${memo.id}`}
                className="flex items-center justify-between px-5 py-3 hover:bg-surface-2 transition-colors duration-[120ms] gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-sm font-medium text-text shrink-0">{memo.ticker}</span>
                  <span className="text-sm text-muted truncate">{memo.companyName}</span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <SentimentBadge sentiment={memo.overallSentiment} />
                  <span className="text-xs text-subtle">{new Date(memo.createdAt).toLocaleDateString()}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
