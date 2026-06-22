import type { Source } from "@/lib/domain/types";

interface SourceListProps {
  sources: Source[];
}

/** Numbered source list with anchor ids for in-page linking from SourceChips. */
export function SourceList({ sources }: SourceListProps) {
  if (sources.length === 0) return null;

  return (
    <section aria-label="Sources">
      <h2 className="text-lg font-semibold text-text mb-4">Sources</h2>
      <ol className="space-y-4">
        {sources.map((src, idx) => (
          <li
            key={src.id}
            id={`source-${src.id}`}
            className="text-sm scroll-mt-20"
          >
            <div className="flex items-baseline gap-2 mb-1">
              <span className="font-mono text-xs text-subtle shrink-0">
                [{idx + 1}]
              </span>
              <span className="font-mono text-xs uppercase tracking-wide text-subtle shrink-0">
                {src.kind}
              </span>
              {src.url ? (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-accent hover:underline font-medium leading-snug"
                >
                  {src.title}
                </a>
              ) : (
                <span className="font-medium text-text leading-snug">{src.title}</span>
              )}
              {src.date && (
                <span className="text-subtle shrink-0">· {src.date}</span>
              )}
            </div>
            <p className="ml-12 text-muted leading-relaxed">{src.snippet}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
