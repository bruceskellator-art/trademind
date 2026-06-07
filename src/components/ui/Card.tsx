import React from "react";
import { cn } from "@/lib/cn";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

type HeadingLevel = "h2" | "h3";

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Semantic heading level (default: "h2"). */
  as?: HeadingLevel;
  children?: React.ReactNode;
}

interface CardBodyProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
}

/**
 * Surface-level container. Never nest Card inside another Card.
 * bg-surface, 1px border-border, rounded-lg, shadow-sm.
 */
export function Card({ className, children, ...rest }: CardProps) {
  return (
    <div
      {...rest}
      className={cn(
        "bg-surface border border-border rounded-lg shadow-sm",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Card header region — add padding and layout as needed via className. */
export function CardHeader({ className, children, ...rest }: CardHeaderProps) {
  return (
    <div
      {...rest}
      className={cn("px-5 pt-5 pb-3", className)}
    >
      {children}
    </div>
  );
}

/** Card title rendered as an h2 (default) or h3. */
export function CardTitle({
  as: Tag = "h2",
  className,
  children,
  ...rest
}: CardTitleProps) {
  return (
    <Tag
      {...rest}
      className={cn(
        "text-text font-semibold text-base leading-tight",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/** Card body region — padded content area. */
export function CardBody({ className, children, ...rest }: CardBodyProps) {
  return (
    <div
      {...rest}
      className={cn("px-5 pb-5", className)}
    >
      {children}
    </div>
  );
}
