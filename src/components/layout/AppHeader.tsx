"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { DemoBadge } from "@/components/ui";
import { ThemeToggle } from "./ThemeToggle";

interface AppHeaderProps {
  isDemo: boolean;
}

const NAV_LINKS = [
  { href: "/", label: "Research" },
  { href: "/memos", label: "Memos" },
  { href: "/watchlist", label: "Watchlist" },
  { href: "/track-record", label: "Track record" },
] as const;

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <Link
      href={href}
      aria-current={isActive ? "page" : undefined}
      className={cn(
        "text-sm px-3 py-1.5 rounded-md transition-colors duration-[120ms]",
        isActive
          ? "text-text font-medium bg-surface-3"
          : "text-muted hover:text-text hover:bg-surface-3",
      )}
    >
      {label}
    </Link>
  );
}

/**
 * Sticky top app header with wordmark, nav, theme toggle, and optional demo badge.
 * Rendered as a server component wrapper; inner NavLink is client for active state.
 */
export function AppHeader({ isDemo }: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-[var(--tm-z-sticky,20)] bg-surface border-b border-border">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="flex h-14 items-center gap-4 flex-wrap sm:flex-nowrap">
          {/* Wordmark */}
          <Link
            href="/"
            className="font-mono text-sm font-semibold tracking-tight text-text shrink-0 mr-2"
            aria-label="TradeMind home"
          >
            TradeMind
          </Link>

          {/* Nav */}
          <nav aria-label="Main navigation" className="flex items-center gap-1 flex-wrap">
            {NAV_LINKS.map((link) => (
              <NavLink key={link.href} href={link.href} label={link.label} />
            ))}
          </nav>

          {/* Right side */}
          <div className="ml-auto flex items-center gap-2 shrink-0">
            {isDemo && <DemoBadge />}
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
