import { cn } from "@/lib/cn";

const FULL_TEXT_PARTS = {
  before: "TradeMind is an automated research and education tool. It is ",
  bold: "not financial advice",
  after:
    ", not a recommendation to buy or sell any security, and may be wrong. Data may be delayed, incomplete, or — in demo mode — simulated. Always do your own research and consult a licensed professional before investing.",
};

const INLINE_TEXT_PARTS = {
  before: "This is ",
  bold: "not financial advice",
  after: ". Data may be delayed or simulated. Always do your own research.",
};

interface DisclaimerProps {
  className?: string;
}

/**
 * Full disclaimer paragraph for display in footers and per-memo contexts.
 * "not financial advice" is always bold.
 */
export function Disclaimer({ className }: DisclaimerProps) {
  return (
    <p className={cn("text-xs text-subtle leading-relaxed", className)}>
      {FULL_TEXT_PARTS.before}
      <strong className="font-semibold">{FULL_TEXT_PARTS.bold}</strong>
      {FULL_TEXT_PARTS.after}
    </p>
  );
}

/**
 * Compact one-liner disclaimer for inline usage.
 * "not financial advice" is always bold.
 */
export function DisclaimerInline({ className }: DisclaimerProps) {
  return (
    <span className={cn("text-xs text-subtle", className)}>
      {INLINE_TEXT_PARTS.before}
      <strong className="font-semibold">{INLINE_TEXT_PARTS.bold}</strong>
      {INLINE_TEXT_PARTS.after}
    </span>
  );
}
