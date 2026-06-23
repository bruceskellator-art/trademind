"use client";

import { useState, useId } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { X, Plus } from "lucide-react";
import { Button, SentimentBadge } from "@/components/ui";
import type { InvestmentMemo, WatchlistEntry } from "@/lib/domain/types";

interface WatchlistEntryWithMemo {
  entry: WatchlistEntry;
  memo: InvestmentMemo | null;
}

interface WatchlistManagerProps {
  items: WatchlistEntryWithMemo[];
}

export function WatchlistManager({ items }: WatchlistManagerProps) {
  const router = useRouter();
  const inputId = useId();
  const errorId = useId();
  const [addTicker, setAddTicker] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [removingTickers, setRemovingTickers] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const ticker = addTicker.trim().toUpperCase();
    if (!ticker) return;
    setIsAdding(true);
    setError(null);
    try {
      const res = await fetch("/api/watchlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Failed to add ticker.");
        return;
      }
      setAddTicker("");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsAdding(false);
    }
  }

  async function handleRemove(ticker: string) {
    setRemovingTickers((prev) => new Set([...prev, ticker]));
    setError(null);
    try {
      const res = await fetch(`/api/watchlist/${ticker}`, { method: "DELETE" });
      if (!res.ok) {
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(json.error ?? "Failed to remove ticker. Please try again.");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to remove ticker. Please try again.");
    } finally {
      setRemovingTickers((prev) => {
        const next = new Set(prev);
        next.delete(ticker);
        return next;
      });
    }
  }

  return (
    <div className="space-y-8">
      {/* Add form */}
      <form onSubmit={handleAdd} className="flex gap-3 max-w-sm" aria-label="Add ticker to watchlist">
        <div className="flex-1">
          <label htmlFor={inputId} className="sr-only">Ticker symbol</label>
          <input
            id={inputId}
            type="text"
            value={addTicker}
            onChange={(e) => setAddTicker(e.target.value)}
            placeholder="e.g. MSFT"
            disabled={isAdding}
            aria-describedby={error ? errorId : undefined}
            className="w-full h-10 px-3 rounded-md border border-border-strong bg-surface text-sm text-text placeholder:text-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50"
          />
        </div>
        <Button
          type="submit"
          size="sm"
          disabled={isAdding || !addTicker.trim()}
          isLoading={isAdding}
          leftIcon={<Plus size={15} aria-hidden="true" />}
        >
          Add
        </Button>
      </form>

      {error && (
        <p id={errorId} role="alert" className="text-sm text-danger -mt-6">{error}</p>
      )}

      {/* Watchlist entries */}
      {items.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface-2 px-5 py-12 text-center">
          <p className="text-sm text-muted">Your watchlist is empty.</p>
          <p className="text-xs text-subtle mt-1">Add a ticker above to start tracking.</p>
        </div>
      ) : (
        <div className="divide-y divide-border rounded-lg border border-border bg-surface overflow-hidden">
          {items.map(({ entry, memo }) => (
            <div key={entry.ticker} className="flex items-center justify-between px-5 py-4 gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-sm font-semibold text-text shrink-0">
                  {entry.ticker}
                </span>
                {memo ? (
                  <>
                    <span className="text-sm text-muted truncate">{memo.companyName}</span>
                    <SentimentBadge sentiment={memo.overallSentiment} />
                    <Link href={`/memo/${memo.id}`} className="text-xs text-accent hover:underline shrink-0">
                      View memo
                    </Link>
                  </>
                ) : (
                  <span className="text-sm text-subtle">Not researched yet</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => void handleRemove(entry.ticker)}
                disabled={removingTickers.has(entry.ticker)}
                aria-label={`Remove ${entry.ticker} from watchlist`}
                className="flex h-8 w-8 items-center justify-center rounded-md text-subtle hover:text-danger hover:bg-surface-3 transition-colors duration-[120ms] disabled:opacity-50 shrink-0"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
