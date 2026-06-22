import Link from "next/link";
import { SentimentBadge, ConfidenceMeter, DisclaimerInline, Disclaimer } from "@/components/ui";
import { confidenceLabel } from "@/lib/confidence";
import { MemoSection } from "./MemoSection";
import { SnapshotTable } from "./SnapshotTable";
import { SourceList } from "./SourceList";
import type { InvestmentMemo } from "@/lib/domain/types";
import { Info } from "lucide-react";

interface MemoViewProps {
  memo: InvestmentMemo;
}

/** Editorial investment memo view. Composed of focused sub-components. */
export function MemoView({ memo }: MemoViewProps) {
  const confLabel = confidenceLabel(memo.confidenceScore);
  const pct = Math.round(memo.confidenceScore * 100);

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Header */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold text-text">{memo.companyName}</h1>
          <span className="font-mono text-lg text-muted tnum">{memo.ticker}</span>
          <SentimentBadge sentiment={memo.overallSentiment} />
          <span className="text-xs px-2 py-0.5 rounded-full bg-surface-2 text-subtle border border-border font-medium">
            {memo.mode === "demo" ? "Demo" : "Live"}
          </span>
        </div>
        <p className="text-xs text-subtle">
          As of {new Date(memo.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
        </p>
        <DisclaimerInline />
      </header>

      {/* Summary */}
      <section aria-label="Summary">
        <p className="font-serif text-md leading-relaxed text-text max-w-prose">
          {memo.summary}
        </p>
      </section>

      {/* Confidence */}
      <section aria-label="Confidence" className="max-w-sm">
        <ConfidenceMeter score={memo.confidenceScore} />
        <p className="mt-2 text-sm text-muted">
          {confLabel} confidence ({pct}%) — based on {memo.sources.length} source{memo.sources.length !== 1 ? "s" : ""}.{" "}
          <Link href="/track-record" className="text-accent hover:underline">
            See track record →
          </Link>
        </p>
      </section>

      {/* Bull / Bear / Risks */}
      <div className="space-y-8">
        <MemoSection tone="bull" heading="Bull case" points={memo.bullCase} sources={memo.sources} />
        <MemoSection tone="bear" heading="Bear case" points={memo.bearCase} sources={memo.sources} />
        <MemoSection tone="neutralq" heading="Key risks" points={memo.keyRisks} sources={memo.sources} />
      </div>

      {/* Uncertainty flags */}
      {memo.uncertaintyFlags.length > 0 && (
        <section aria-label="What we couldn't verify" className="rounded-lg bg-surface-2 border border-border p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-muted mb-3">
            <Info size={15} aria-hidden="true" className="text-info" />
            What we couldn&apos;t verify
          </h2>
          <ul className="space-y-1.5">
            {memo.uncertaintyFlags.map((flag, i) => (
              <li key={i} className="text-sm text-muted flex gap-2">
                <span aria-hidden="true" className="text-subtle shrink-0">·</span>
                {flag}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Financial snapshot */}
      <section aria-label="Financial snapshot">
        <h2 className="text-lg font-semibold text-text mb-4">Financial snapshot</h2>
        <div className="rounded-lg border border-border bg-surface p-4">
          <SnapshotTable snapshot={memo.financialSnapshot} />
        </div>
      </section>

      {/* Sources */}
      <SourceList sources={memo.sources} />

      {/* Footer disclaimer */}
      <footer className="pt-4 border-t border-border">
        <Disclaimer />
      </footer>
    </article>
  );
}
