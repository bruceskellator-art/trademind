import { Loader2 } from "lucide-react";

interface SpinnerProps {
  /** Size in pixels (default 16). */
  size?: number;
}

/**
 * Accessible loading spinner.
 * Uses Loader2 from lucide-react with animate-spin.
 * Reduced motion is handled globally via `@media (prefers-reduced-motion: reduce)`.
 */
export function Spinner({ size = 16 }: SpinnerProps) {
  return (
    <span role="status">
      <Loader2
        size={size}
        className="animate-spin"
        aria-hidden="true"
      />
      <span className="sr-only">Loading</span>
    </span>
  );
}
