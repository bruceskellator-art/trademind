import type { NewsArticle } from "@/lib/domain/types";
import type { NewsProvider } from "@/lib/providers/types";
import { getFixture } from "@/fixtures/registry";
import { makeFallbackFixture } from "@/fixtures/fallback";

const ANCHOR_ISO = "2026-06-20T00:00:00.000Z";
const MS_PER_DAY = 86_400_000;

export class DemoNewsProvider implements NewsProvider {
  async search(ticker: string, days?: number): Promise<NewsArticle[]> {
    const fixture = getFixture(ticker) ?? makeFallbackFixture(ticker);
    if (days === undefined) return fixture.news;

    const cutoffMs = Date.parse(ANCHOR_ISO) - days * MS_PER_DAY;
    return fixture.news.filter((a) => Date.parse(a.publishedAt) >= cutoffMs);
  }
}
