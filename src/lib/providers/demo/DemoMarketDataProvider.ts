import type { FinancialSnapshot, PricePoint } from "@/lib/domain/types";
import type { MarketDataProvider, SymbolMatch } from "@/lib/providers/types";
import { FIXTURES, FIXTURE_TICKERS, getFixture } from "@/fixtures/registry";
import { makeFallbackFixture } from "@/fixtures/fallback";
import { priceAtOrBefore } from "@/fixtures/priceSeries";

const TICKER_RE = /^[A-Z]{1,5}$/;

export class DemoMarketDataProvider implements MarketDataProvider {
  async resolveSymbol(query: string): Promise<SymbolMatch[]> {
    const trimmed = query.trim();
    if (trimmed.length === 0) return [];

    const lower = trimmed.toLowerCase();
    const upper = trimmed.toUpperCase();

    // Exact ticker or alias match → score 1
    for (const ticker of FIXTURE_TICKERS) {
      const fixture = FIXTURES[ticker];
      if (!fixture) continue;
      const tickerMatch = fixture.ticker === upper;
      const aliasMatch = fixture.aliases.some((a) => a === lower);
      if (tickerMatch || aliasMatch) {
        return [{ ticker: fixture.ticker, name: fixture.companyName, score: 1 }];
      }
    }

    // Ticker-shaped input → generic match
    if (TICKER_RE.test(upper)) {
      return [{ ticker: upper, name: `${upper} Corp`, score: 0.6 }];
    }

    // Substring alias match across all fixtures
    const results: SymbolMatch[] = [];
    for (const ticker of FIXTURE_TICKERS) {
      const fixture = FIXTURES[ticker];
      if (!fixture) continue;
      const matched = fixture.aliases.some((a) => a.includes(lower) || lower.includes(a));
      if (matched) {
        results.push({ ticker: fixture.ticker, name: fixture.companyName, score: 0.7 });
      }
    }
    return results;
  }

  async getSnapshot(ticker: string): Promise<FinancialSnapshot> {
    const fixture = getFixture(ticker) ?? makeFallbackFixture(ticker);
    return fixture.snapshot;
  }

  async getPriceHistory(ticker: string, days: number): Promise<PricePoint[]> {
    if (days <= 0) return [];
    const fixture = getFixture(ticker) ?? makeFallbackFixture(ticker);
    const history = fixture.priceHistory;
    return history.slice(-days);
  }

  async getPriceAt(ticker: string, isoDate: string): Promise<number | null> {
    const fixture = getFixture(ticker) ?? makeFallbackFixture(ticker);
    return priceAtOrBefore(fixture.priceHistory, isoDate);
  }
}
