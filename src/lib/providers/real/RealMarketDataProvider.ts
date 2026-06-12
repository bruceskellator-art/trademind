import type { FinancialSnapshot, PricePoint } from "@/lib/domain/types";
import type { MarketDataProvider, SymbolMatch } from "@/lib/providers/types";
import { fetchWithTimeout } from "@/lib/providers/real/http";

/**
 * Live market data via Stooq's free CSV endpoints (no API key required).
 * Stooq provides daily OHLC history; fundamentals it cannot supply are left
 * `null`, which honestly lowers memo confidence rather than being fabricated.
 */
export class RealMarketDataProvider implements MarketDataProvider {
  async resolveSymbol(query: string): Promise<SymbolMatch[]> {
    const candidate = query.trim().toUpperCase();
    // Stooq has no free symbol-search API; accept ticker-shaped queries only.
    if (/^[A-Z.]{1,6}$/.test(candidate)) {
      return [{ ticker: candidate, name: candidate, score: 0.6 }];
    }
    return [];
  }

  async getPriceHistory(ticker: string, days: number): Promise<PricePoint[]> {
    const series = await this.fetchSeries(ticker);
    return series.slice(-Math.max(days, 1));
  }

  async getSnapshot(ticker: string): Promise<FinancialSnapshot> {
    const series = await this.fetchSeries(ticker);
    const last = series.at(-1);
    const window = series.slice(-252); // ~1 trading year
    const closes = window.map((p) => p.close);
    return {
      price: last?.close ?? 0,
      currency: "USD",
      marketCap: null,
      peRatio: null,
      revenueGrowthYoY: null,
      grossMargin: null,
      freeCashFlow: null,
      fiftyTwoWeekHigh: closes.length ? Math.max(...closes) : null,
      fiftyTwoWeekLow: closes.length ? Math.min(...closes) : null,
      asOf: last?.date ?? new Date().toISOString().slice(0, 10),
    };
  }

  async getPriceAt(ticker: string, isoDate: string): Promise<number | null> {
    const series = await this.fetchSeries(ticker);
    const target = isoDate.slice(0, 10);
    let result: number | null = null;
    for (const point of series) {
      if (point.date <= target) result = point.close;
      else break;
    }
    return result;
  }

  private async fetchSeries(ticker: string): Promise<PricePoint[]> {
    const symbol = `${ticker.toLowerCase()}.us`;
    const res = await fetchWithTimeout(
      `https://stooq.com/q/d/l/?s=${encodeURIComponent(symbol)}&i=d`,
    );
    return parseStooqCsv(await res.text());
  }
}

/** Parse Stooq daily CSV (Date,Open,High,Low,Close,Volume) into closes. */
export function parseStooqCsv(csv: string): PricePoint[] {
  const lines = csv.trim().split("\n");
  if (lines.length < 2) return [];
  const points: PricePoint[] = [];
  for (const line of lines.slice(1)) {
    const cols = line.split(",");
    const date = cols[0];
    const close = Number(cols[4]);
    if (date && Number.isFinite(close)) {
      points.push({ date, close });
    }
  }
  return points;
}
