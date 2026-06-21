"use client";

import { useState, useId } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";

const EXAMPLE_TICKERS = ["AAPL", "NVDA", "TSLA", "KO"] as const;

interface SearchBarProps {
  className?: string;
}

/**
 * Hero search form. POSTs to /api/research and navigates to /research/[sessionId].
 * Example ticker chips prefill and auto-submit.
 */
export function SearchBar({ className }: SearchBarProps) {
  const router = useRouter();
  const inputId = useId();
  const errorId = useId();
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(q: string) {
    const trimmed = q.trim();
    if (!trimmed) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const json = (await res.json()) as { ok: boolean; data?: { sessionId: string }; error?: string };
      if (!res.ok || !json.ok || !json.data?.sessionId) {
        setError(json.error ?? "Research failed. Please try again.");
        return;
      }
      router.push(`/research/${json.data.sessionId}`);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submit(query);
  }

  function handleChipClick(ticker: string) {
    setQuery(ticker);
    void submit(ticker);
  }

  return (
    <div className={className}>
      <h1 className="text-3xl font-semibold text-text leading-tight">
        Honest research for any stock.
      </h1>
      <p className="mt-3 text-md text-muted max-w-xl">
        Source-grounded memos, calibrated confidence, and a real track record — for everyday investors.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-8 flex flex-col sm:flex-row gap-3 max-w-lg"
        aria-label="Stock research search"
      >
        <div className="flex-1">
          <label htmlFor={inputId} className="sr-only">
            Ticker or company name
          </label>
          <input
            id={inputId}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter ticker or company name…"
            disabled={isLoading}
            aria-describedby={error ? errorId : undefined}
            aria-invalid={error ? true : undefined}
            className="w-full h-11 px-4 rounded-md border border-border-strong bg-surface text-text placeholder:text-subtle text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-50"
          />
        </div>
        <Button
          type="submit"
          disabled={isLoading || !query.trim()}
          isLoading={isLoading}
          leftIcon={!isLoading ? <Search size={16} aria-hidden="true" /> : undefined}
          className="shrink-0"
        >
          {isLoading ? "Researching…" : "Research"}
        </Button>
      </form>

      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Example tickers">
        {EXAMPLE_TICKERS.map((ticker) => (
          <button
            key={ticker}
            type="button"
            onClick={() => handleChipClick(ticker)}
            disabled={isLoading}
            aria-label={`Research ${ticker}`}
            className="font-mono text-xs px-3 py-1.5 rounded-md border border-border bg-surface hover:bg-surface-3 text-text disabled:opacity-50 transition-colors duration-[120ms]"
          >
            {ticker}
          </button>
        ))}
      </div>
    </div>
  );
}
