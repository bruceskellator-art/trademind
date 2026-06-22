import { TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";
import { SourceChip } from "@/components/ui";
import type { MemoPoint, Source } from "@/lib/domain/types";

type SectionTone = "bull" | "bear" | "neutralq";

interface MemoSectionProps {
  tone: SectionTone;
  heading: string;
  points: MemoPoint[];
  sources: Source[];
}

const TONE_CONFIG: Record<SectionTone, { icon: React.ReactNode; headingClass: string; borderClass: string }> = {
  bull: {
    icon: <TrendingUp size={16} aria-hidden="true" className="text-bull" />,
    headingClass: "text-bull",
    borderClass: "border-l-2 border-bull-subtle pl-4",
  },
  bear: {
    icon: <TrendingDown size={16} aria-hidden="true" className="text-bear" />,
    headingClass: "text-bear",
    borderClass: "border-l-2 border-bear-subtle pl-4",
  },
  neutralq: {
    icon: <AlertTriangle size={16} aria-hidden="true" className="text-neutralq" />,
    headingClass: "text-neutralq",
    borderClass: "border-l-2 border-neutralq-subtle pl-4",
  },
};

function sourceById(sources: Source[], id: string): Source | undefined {
  return sources.find((s) => s.id === id);
}

/** A single bull/bear/risk section with MemoPoints and their source chips. */
export function MemoSection({ tone, heading, points, sources }: MemoSectionProps) {
  const config = TONE_CONFIG[tone];

  return (
    <section aria-label={heading} className={config.borderClass}>
      <h3 className={`flex items-center gap-2 text-sm font-semibold uppercase tracking-wide mb-3 ${config.headingClass}`}>
        {config.icon}
        {heading}
      </h3>
      {points.length === 0 ? (
        <p className="text-sm text-subtle">No points recorded.</p>
      ) : (
        <ul className="space-y-4">
          {points.map((point, idx) => (
            <li key={idx} className="space-y-2">
              <p className="text-base text-text leading-relaxed">{point.point}</p>
              {point.sourceIds.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {point.sourceIds.map((sid) => {
                    const src = sourceById(sources, sid);
                    if (!src) return null;
                    return (
                      <SourceChip
                        key={sid}
                        id={sid}
                        kind={src.kind}
                        title={src.title}
                        href={`#source-${sid}`}
                      />
                    );
                  })}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
