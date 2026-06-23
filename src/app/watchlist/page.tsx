export const dynamic = "force-dynamic";

import { getSeededDb } from "@/lib/db/index";
import { listWatchlist } from "@/lib/db/repositories/watchlist";
import { latestMemoForTicker } from "@/lib/db/repositories/memos";
import { WatchlistManager } from "@/components/watchlist/WatchlistManager";
import type { InvestmentMemo, WatchlistEntry } from "@/lib/domain/types";

interface WatchlistEntryWithMemo {
  entry: WatchlistEntry;
  memo: InvestmentMemo | null;
}

export default function WatchlistPage() {
  const db = getSeededDb();
  const entries = listWatchlist(db);
  const items: WatchlistEntryWithMemo[] = entries.map((entry) => ({
    entry,
    memo: latestMemoForTicker(db, entry.ticker),
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-semibold text-text mb-8">Watchlist</h1>
      <WatchlistManager items={items} />
    </div>
  );
}
