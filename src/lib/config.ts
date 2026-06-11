import type { RunMode } from "@/lib/domain/types";

/**
 * Resolves which implementation (real vs demo) each provider should use, based on
 * environment. TradeMind always runs — when a key is absent, that provider falls
 * back to deterministic demo data. `TRADEMIND_MODE=demo` forces everything to demo.
 */
export interface ProviderModes {
  llm: RunMode;
  market: RunMode;
  news: RunMode;
  filing: RunMode;
}

function isForcedDemo(): boolean {
  return (process.env.TRADEMIND_MODE ?? "").toLowerCase() === "demo";
}

export function resolveProviderModes(): ProviderModes {
  if (isForcedDemo()) {
    return { llm: "demo", market: "demo", news: "demo", filing: "demo" };
  }
  return {
    llm: process.env.ANTHROPIC_API_KEY ? "live" : "demo",
    market: process.env.TRADEMIND_LIVE_MARKET_DATA === "1" ? "live" : "demo",
    news: process.env.TAVILY_API_KEY ? "live" : "demo",
    // SEC EDGAR needs no key; treat as live unless forced demo.
    filing: "live",
  };
}

/**
 * The session-level mode shown to users. We surface "live" only when the LLM
 * analysis itself is real — that is the part users must not mistake for simulated.
 */
export function appMode(): RunMode {
  return resolveProviderModes().llm;
}

export function isDemoMode(): boolean {
  return appMode() === "demo";
}

export function databasePath(): string {
  return process.env.TRADEMIND_DB ?? ".data/trademind.db";
}

export const ANTHROPIC_MODELS = {
  /** Synthesis + agent reasoning. */
  primary: "claude-opus-4-8",
  /** Cheap groundedness judge. */
  judge: "claude-haiku-4-5-20251001",
} as const;
