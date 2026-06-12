import type { NewsArticle } from "@/lib/domain/types";
import type { NewsProvider } from "@/lib/providers/types";
import { fetchWithTimeout } from "@/lib/providers/real/http";

interface TavilyResult {
  title?: string;
  url?: string;
  content?: string;
  published_date?: string;
}

/** Live news search via the Tavily API (requires TAVILY_API_KEY). */
export class RealNewsProvider implements NewsProvider {
  constructor(private readonly apiKey: string) {}

  async search(ticker: string, days: number): Promise<NewsArticle[]> {
    const res = await fetchWithTimeout("https://api.tavily.com/search", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        api_key: this.apiKey,
        query: `${ticker} stock news earnings`,
        topic: "news",
        days: Math.max(days, 1),
        max_results: 8,
      }),
    });
    const data = (await res.json()) as { results?: TavilyResult[] };
    return parseTavilyResults(ticker, data.results ?? []);
  }
}

export function parseTavilyResults(
  ticker: string,
  results: TavilyResult[],
): NewsArticle[] {
  return results.map((r, i) => ({
    id: `${ticker.toLowerCase()}-news-${i + 1}`,
    title: r.title ?? "Untitled",
    url: r.url ?? null,
    source: r.url ? safeHost(r.url) : "unknown",
    publishedAt: r.published_date ?? "",
    snippet: (r.content ?? "").slice(0, 500),
  }));
}

function safeHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
}
