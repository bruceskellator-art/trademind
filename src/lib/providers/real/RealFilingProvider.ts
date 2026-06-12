import type { Filing, FilingKind } from "@/lib/domain/types";
import type { FilingProvider } from "@/lib/providers/types";
import { fetchWithTimeout } from "@/lib/providers/real/http";

interface EdgarHit {
  _id?: string;
  _source?: { file_date?: string; display_names?: string[] };
}

/**
 * Live SEC filings via EDGAR full-text search (no API key; requires a
 * descriptive User-Agent per SEC fair-access policy). Returns metadata + a
 * short excerpt; full-document chunking happens in the agent layer.
 */
export class RealFilingProvider implements FilingProvider {
  private readonly userAgent = "TradeMind research tool (contact@example.com)";

  async latest(ticker: string, kind: FilingKind): Promise<Filing | null> {
    const url =
      `https://efts.sec.gov/LATEST/search-index?q=%22${encodeURIComponent(ticker)}%22` +
      `&forms=${encodeURIComponent(kind)}`;
    try {
      const res = await fetchWithTimeout(url, {
        headers: { "User-Agent": this.userAgent },
      });
      const data = (await res.json()) as { hits?: { hits?: EdgarHit[] } };
      const hit = data.hits?.hits?.[0];
      if (!hit) return null;
      return {
        ticker: ticker.toUpperCase(),
        kind,
        filedAt: hit._source?.file_date ?? "",
        url: hit._id ? `https://www.sec.gov/Archives/edgar/data/${hit._id}` : null,
        text: (hit._source?.display_names ?? []).join("; "),
      };
    } catch {
      // Filings are best-effort; absence becomes an uncertainty flag downstream.
      return null;
    }
  }
}
