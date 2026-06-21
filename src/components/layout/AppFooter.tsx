import { Disclaimer } from "@/components/ui";

interface AppFooterProps {
  isDemo: boolean;
}

/**
 * App footer with full disclaimer and optional demo data note.
 */
export function AppFooter({ isDemo }: AppFooterProps) {
  return (
    <footer className="mt-auto border-t border-border bg-surface-2">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 space-y-2">
        <Disclaimer />
        {isDemo && (
          <p className="text-xs text-subtle">
            Demo data — figures may be simulated and do not reflect real market conditions.
          </p>
        )}
      </div>
    </footer>
  );
}
