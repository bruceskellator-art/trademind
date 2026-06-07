import { cn } from "@/lib/cn";
import type { SourceKind } from "@/lib/domain/types";

interface SourceChipProps {
  id: string;
  kind: SourceKind;
  title: string;
  /** Called with the source id when the chip is activated. */
  onSelect?: (id: string) => void;
  /** Renders an anchor tag when provided and onSelect is absent. */
  href?: string;
  className?: string;
}

const BASE_CLASSES =
  "inline-flex items-center gap-2 rounded-md border border-border bg-surface hover:bg-surface-3 px-2.5 py-1.5 text-sm max-w-[240px] transition-colors duration-[120ms]";

/** Allow only safe navigable schemes; reject javascript:, data:, etc. */
function isSafeHref(href: string): boolean {
  try {
    const { protocol } = new URL(href, "http://local.invalid");
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Focusable chip that identifies a source by kind prefix and title.
 * Renders as a <button> when onSelect is provided, otherwise as an <a> when href
 * is a safe http(s) URL, otherwise as a non-interactive <span>.
 * Keyboard accessible; focus ring is handled globally.
 */
export function SourceChip({
  id,
  kind,
  title,
  onSelect,
  href,
  className,
}: SourceChipProps) {
  const content = (
    <>
      <span className="font-mono text-xs uppercase tracking-wide text-subtle shrink-0">
        {kind}
      </span>
      <span className="truncate text-text">{title}</span>
    </>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(id)}
        className={cn(BASE_CLASSES, "cursor-pointer", className)}
      >
        {content}
      </button>
    );
  }

  if (href && isSafeHref(href)) {
    return (
      <a
        href={href}
        rel="noopener noreferrer"
        className={cn(BASE_CLASSES, "cursor-pointer", className)}
      >
        {content}
      </a>
    );
  }

  return (
    <span className={cn(BASE_CLASSES, "cursor-default", className)}>
      {content}
    </span>
  );
}
