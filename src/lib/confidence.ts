import type { Sentiment } from "@/lib/domain/types";

export type ConfidenceTier = "very-low" | "low" | "moderate" | "high" | "very-high";

const TIER_LABELS: Record<ConfidenceTier, string> = {
  "very-low": "Very low",
  low: "Low",
  moderate: "Moderate",
  high: "High",
  "very-high": "Very high",
};

/** Map a 0..1 confidence score to a 5-step tier. Clamps out-of-range input. */
export function confidenceTier(score: number): ConfidenceTier {
  const s = clamp01(score);
  if (s < 0.2) return "very-low";
  if (s < 0.4) return "low";
  if (s < 0.6) return "moderate";
  if (s < 0.8) return "high";
  return "very-high";
}

/** Human-readable label for a confidence score. */
export function confidenceLabel(score: number): string {
  return TIER_LABELS[confidenceTier(score)];
}

/** CSS custom-property name for the confidence ramp color matching the score. */
export function confidenceColorVar(score: number): string {
  const tier = confidenceTier(score);
  const idx: Record<ConfidenceTier, number> = {
    "very-low": 1,
    low: 2,
    moderate: 3,
    high: 4,
    "very-high": 5,
  };
  return `var(--tm-conf-${idx[tier]})`;
}

/** Confidence as an integer percentage (0..100). */
export function confidencePercent(score: number): number {
  return Math.round(clamp01(score) * 100);
}

export interface SentimentMeta {
  label: string;
  /** lucide-react icon name to render. */
  icon: "trending-up" | "trending-down" | "minus";
  /** token-based class fragment used by the badge. */
  tone: "bull" | "bear" | "neutralq";
}

const SENTIMENT_META: Record<Sentiment, SentimentMeta> = {
  bullish: { label: "Bullish", icon: "trending-up", tone: "bull" },
  bearish: { label: "Bearish", icon: "trending-down", tone: "bear" },
  neutral: { label: "Neutral", icon: "minus", tone: "neutralq" },
};

export function sentimentMeta(sentiment: Sentiment): SentimentMeta {
  return SENTIMENT_META[sentiment];
}

function clamp01(n: number): number {
  if (Number.isNaN(n)) return 0;
  return Math.min(1, Math.max(0, n));
}
