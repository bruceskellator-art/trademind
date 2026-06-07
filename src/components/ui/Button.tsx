import React from "react";
import { cn } from "@/lib/cn";
import { Spinner } from "./Spinner";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style variant (default: "primary"). */
  variant?: ButtonVariant;
  /** Size preset (default: "md"). md enforces min-height 44px for touch targets. */
  size?: ButtonSize;
  /** Shows a spinner and disables the button when true. */
  isLoading?: boolean;
  /** Optional icon rendered before the label. */
  leftIcon?: React.ReactNode;
  /** Ref forwarded to the underlying button element (React 19 ref-as-prop). */
  ref?: React.Ref<HTMLButtonElement>;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-accent-fg hover:bg-[var(--tm-accent-hover)] active:bg-[var(--tm-accent-active)]",
  secondary:
    "bg-surface border border-border text-text hover:bg-surface-3",
  ghost:
    "bg-transparent text-text hover:bg-surface-3",
  danger:
    "bg-[var(--tm-danger)] text-white hover:opacity-90 active:opacity-80",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "min-h-[44px] px-4 py-2.5 text-sm gap-2",
};

/**
 * General-purpose button with variant, size, loading state, and icon support.
 * Extends all native button HTML attributes.
 */
export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  leftIcon,
  disabled,
  className,
  children,
  ref,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || isLoading;

  return (
    <button
      {...rest}
      ref={ref}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={cn(
        "inline-flex items-center justify-center rounded-md font-medium transition-colors duration-[120ms]",
        "cursor-pointer",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        isDisabled && "opacity-50 cursor-not-allowed",
        className,
      )}
    >
      {isLoading ? (
        <Spinner size={size === "sm" ? 14 : 16} />
      ) : (
        leftIcon && <span aria-hidden="true">{leftIcon}</span>
      )}
      {children}
    </button>
  );
}
