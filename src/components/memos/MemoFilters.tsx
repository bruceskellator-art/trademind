"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useId } from "react";
import type { Sentiment } from "@/lib/domain/types";

const SENTIMENTS: { value: Sentiment | ""; label: string }[] = [
  { value: "", label: "All" },
  { value: "bullish", label: "Bullish" },
  { value: "neutral", label: "Neutral" },
  { value: "bearish", label: "Bearish" },
];

/** Updates ?ticker= and ?sentiment= query params via router.push. */
export function MemoFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tickerInputId = useId();
  const sentimentSelectId = useId();

  const currentTicker = searchParams.get("ticker") ?? "";
  const currentSentiment = searchParams.get("sentiment") ?? "";

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap gap-3 items-end">
      <div className="flex flex-col gap-1">
        <label htmlFor={tickerInputId} className="text-xs font-medium text-muted">
          Ticker
        </label>
        <input
          id={tickerInputId}
          type="text"
          defaultValue={currentTicker}
          placeholder="e.g. AAPL"
          onBlur={(e) => updateParam("ticker", e.target.value.trim().toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              updateParam("ticker", e.currentTarget.value.trim().toUpperCase());
            }
          }}
          className="h-9 px-3 rounded-md border border-border bg-surface text-sm text-text placeholder:text-subtle w-28 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor={sentimentSelectId} className="text-xs font-medium text-muted">
          Sentiment
        </label>
        <select
          id={sentimentSelectId}
          value={currentSentiment}
          onChange={(e) => updateParam("sentiment", e.target.value)}
          className="h-9 px-3 rounded-md border border-border bg-surface text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          {SENTIMENTS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
