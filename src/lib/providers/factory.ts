import { resolveProviderModes, appMode } from "@/lib/config";
import type { FilingProvider, LLMProvider, MarketDataProvider, NewsProvider } from "@/lib/providers/types";
import { DemoMarketDataProvider } from "@/lib/providers/demo/DemoMarketDataProvider";
import { DemoNewsProvider } from "@/lib/providers/demo/DemoNewsProvider";
import { DemoFilingProvider } from "@/lib/providers/demo/DemoFilingProvider";
import { DemoLLMProvider } from "@/lib/providers/demo/DemoLLMProvider";
import { RealMarketDataProvider } from "@/lib/providers/real/RealMarketDataProvider";
import { RealNewsProvider } from "@/lib/providers/real/RealNewsProvider";
import { RealFilingProvider } from "@/lib/providers/real/RealFilingProvider";
import { RealLLMProvider } from "@/lib/providers/real/RealLLMProvider";

export interface Providers {
  market: MarketDataProvider;
  news: NewsProvider;
  filing: FilingProvider;
  llm: LLMProvider;
}

/** Read a required env var, throwing a clear error if it is missing/empty. */
function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required for live mode`);
  }
  return value;
}

export function makeProviders(): Providers {
  const modes = resolveProviderModes();

  const market: MarketDataProvider =
    modes.market === "demo"
      ? new DemoMarketDataProvider()
      : new RealMarketDataProvider();

  const news: NewsProvider =
    modes.news === "demo"
      ? new DemoNewsProvider()
      : new RealNewsProvider(requireEnv("TAVILY_API_KEY"));

  const filing: FilingProvider =
    appMode() === "demo"
      ? new DemoFilingProvider()
      : new RealFilingProvider();

  const llm: LLMProvider =
    modes.llm === "demo"
      ? new DemoLLMProvider()
      : new RealLLMProvider(requireEnv("ANTHROPIC_API_KEY"));

  return { market, news, filing, llm };
}
