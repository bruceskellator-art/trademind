import type { Filing, FilingKind } from "@/lib/domain/types";
import type { FilingProvider } from "@/lib/providers/types";
import { getFixture } from "@/fixtures/registry";
import { makeFallbackFixture } from "@/fixtures/fallback";

export class DemoFilingProvider implements FilingProvider {
  async latest(ticker: string, _kind?: FilingKind): Promise<Filing | null> {
    const fixture = getFixture(ticker) ?? makeFallbackFixture(ticker);
    return fixture.filing;
  }
}
