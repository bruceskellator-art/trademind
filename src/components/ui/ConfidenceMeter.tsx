import { useId } from "react";
import {
  confidencePercent,
  confidenceLabel,
  confidenceColorVar,
} from "@/lib/confidence";
import { cn } from "@/lib/cn";

interface ConfidenceMeterProps {
  /** Confidence score in range 0..1. Values outside range are clamped. */
  score: number;
  /** Optional accessible label prefix (default: "Confidence"). */
  label?: string;
  /** Whether to show the numeric percentage (default: true). */
  showPercent?: boolean;
  className?: string;
}

/**
 * Accessible confidence meter.
 * Uses role="meter" with aria attributes and a visual track + fill.
 * Fill color comes from the confidence ramp via confidenceColorVar().
 * Always shows label text — never color alone.
 */
export function ConfidenceMeter({
  score,
  label = "Confidence",
  showPercent = true,
  className,
}: ConfidenceMeterProps) {
  const percent = confidencePercent(score);
  const tier = confidenceLabel(score);
  const labelId = useId();
  const percentId = useId();
  // Accessible name is built from the visible text nodes (single source of truth).
  const labelledBy = showPercent ? `${labelId} ${percentId}` : labelId;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div
        role="meter"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-labelledby={labelledBy}
        className="relative h-2 w-full rounded-full bg-surface-3 overflow-hidden"
      >
        <div
          className="h-full rounded-full transition-[width] duration-[180ms]"
          style={{
            width: `${percent}%`,
            backgroundColor: confidenceColorVar(score),
          }}
        />
      </div>
      <div className="flex items-center justify-between text-xs">
        <span id={labelId} className="text-muted">
          {label}: {tier}
        </span>
        {showPercent && (
          <span id={percentId} className="font-mono tnum text-muted">
            {percent}%
          </span>
        )}
      </div>
    </div>
  );
}
