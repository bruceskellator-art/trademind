import { useId } from "react";
import { Info } from "lucide-react";
import { Badge } from "./Badge";
import { cn } from "@/lib/cn";

interface DemoBadgeProps {
  className?: string;
}

const DEMO_EXPLANATION =
  "This session uses simulated demo data, not live market data. Results are for educational purposes only.";

/**
 * Persistent badge indicating the app is running in demo mode with simulated data.
 * Uses warning tone. The full explanation is exposed to assistive technology via a
 * visually-hidden span linked with aria-describedby (not just a title attribute).
 */
export function DemoBadge({ className }: DemoBadgeProps) {
  const descriptionId = useId();

  return (
    <Badge
      tone="warning"
      title={DEMO_EXPLANATION}
      aria-describedby={descriptionId}
      className={cn(className)}
    >
      <Info size={12} aria-hidden="true" />
      Demo data
      <span id={descriptionId} className="sr-only">
        {DEMO_EXPLANATION}
      </span>
    </Badge>
  );
}
