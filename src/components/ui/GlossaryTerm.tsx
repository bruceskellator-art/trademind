"use client";

import { useState, useId, useEffect } from "react";
import type { ReactNode, KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

interface GlossaryTermProps {
  term: string;
  definition: string;
  children?: ReactNode;
  className?: string;
}

/**
 * Inline glossary term with a tooltip on hover and focus.
 * Operable by keyboard: focus reveals the tooltip; Enter/Space toggle it;
 * Escape hides it. The tooltip is linked via aria-describedby only while visible.
 */
export function GlossaryTerm({
  term,
  definition,
  children,
  className,
}: GlossaryTermProps) {
  const tooltipId = useId();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setIsVisible(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isVisible]);

  const handleKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setIsVisible((prev) => !prev);
    }
  };

  return (
    <span className={cn("relative inline-block", className)}>
      <span
        role="button"
        tabIndex={0}
        aria-describedby={isVisible ? tooltipId : undefined}
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
        onKeyDown={handleKeyDown}
        className="border-b border-dotted border-current cursor-help"
      >
        {children ?? term}
      </span>

      <span
        id={tooltipId}
        role="tooltip"
        className={cn(
          "absolute bottom-full left-0 mb-1.5 z-[var(--tm-z-dropdown,10)]",
          "w-max max-w-xs rounded-md border border-border bg-surface shadow-md p-2",
          "text-sm text-text leading-snug",
          "pointer-events-none select-none",
          isVisible ? "block" : "hidden",
        )}
      >
        {definition}
      </span>
    </span>
  );
}
