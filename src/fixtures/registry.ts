import type { CompanyFixture, FixtureRegistry } from "@/fixtures/types";
import { apple } from "@/fixtures/companies/apple";
import { nvidia } from "@/fixtures/companies/nvidia";
import { tesla } from "@/fixtures/companies/tesla";
import { cocaCola } from "@/fixtures/companies/coca-cola";

export const FIXTURES: FixtureRegistry = {
  AAPL: apple,
  NVDA: nvidia,
  TSLA: tesla,
  KO: cocaCola,
};

export const FIXTURE_TICKERS: string[] = Object.keys(FIXTURES);

export function getFixture(ticker: string): CompanyFixture | null {
  const upper = ticker.trim().toUpperCase();
  return FIXTURES[upper] ?? null;
}
