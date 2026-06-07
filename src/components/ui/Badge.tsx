import React from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/cn";
import { sentimentMeta } from "@/lib/confidence";
import type { Sentiment } from "@/lib/domain/types";

type BadgeTone = "neutral" | "neutralq" | "accent" | "bull" | "bear" | "warning";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Color tone for the badge (default: "neutral"). */
  tone?: BadgeTone;
  children?: React.ReactNode;
}

interface SentimentBadgeProps {
  sentiment: Sentiment;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral:  "bg-surface-2 text-muted",
  neutralq: "bg-[var(--tm-neutral-subtle)] text-[var(--tm-neutral)]",
  accent:   "bg-accent-subtle text-accent",
  bull:     "bg-bull-subtle text-bull",
  bear:     "bg-bear-subtle text-bear",
  warning:  "bg-[var(--tm-neutral-subtle)] text-[var(--tm-warning)]",
};

/**
 * Generic small pill badge with semantic tone.
 * Always visible as text — never color-only.
 */
export function Badge({
  tone = "neutral",
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      {...rest}
      className={cn(
        "inline-flex items-center gap-1 rounded-full text-xs font-medium px-2 py-0.5",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const SENTIMENT_ICON_MAP = {
  "trending-up": TrendingUp,
  "trending-down": TrendingDown,
  "minus": Minus,
} as const;

/**
 * Sentiment-aware badge using design-system metadata.
 * Always shows icon + label text — never relies on color alone.
 */
export function SentimentBadge({ sentiment, className }: SentimentBadgeProps) {
  const meta = sentimentMeta(sentiment);
  const Icon = SENTIMENT_ICON_MAP[meta.icon];

  return (
    <Badge tone={meta.tone} className={className}>
      <Icon size={12} aria-hidden="true" />
      {meta.label}
    </Badge>
  );
}
