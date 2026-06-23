"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Spinner } from "@/components/ui";
import { MemoView } from "@/components/memo/MemoView";
import type { AgentStep, InvestmentMemo } from "@/lib/domain/types";

interface AgentTraceProps {
  sessionId: string;
}

const STEP_KIND_LABELS: Record<string, string> = {
  thought: "Thinking",
  tool_call: "Tool",
  observation: "Observed",
  final: "Conclusion",
};

const STEP_KIND_CLASSES: Record<string, string> = {
  thought: "text-muted",
  tool_call: "text-accent",
  observation: "text-subtle",
  final: "text-text font-medium",
};

function StepRow({ step }: { step: AgentStep }) {
  const label = STEP_KIND_LABELS[step.kind] ?? step.kind;
  const textClass = STEP_KIND_CLASSES[step.kind] ?? "text-text";

  return (
    <li className="flex gap-3 text-sm animate-in-step">
      <span className="font-mono text-xs text-subtle w-20 shrink-0 pt-0.5">{label}</span>
      <div className="flex-1 min-w-0">
        <p className={textClass}>{step.message}</p>
        {step.kind === "tool_call" && step.tool && (
          <p className="font-mono text-xs text-subtle mt-1 truncate">
            {step.tool}
            {step.toolArgs ? ` (${JSON.stringify(step.toolArgs).slice(0, 80)})` : ""}
          </p>
        )}
      </div>
    </li>
  );
}

/**
 * Opens an EventSource on /api/research/[id]/stream and renders steps as they arrive.
 * On "complete" event, renders MemoView with the embedded memo payload.
 */
export function AgentTrace({ sessionId }: AgentTraceProps) {
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [memo, setMemo] = useState<InvestmentMemo | null>(null);
  const [isDone, setIsDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    const es = new EventSource(`/api/research/${sessionId}/stream`);

    es.addEventListener("step", (e) => {
      if (!active) return;
      try {
        const step = JSON.parse(e.data) as AgentStep;
        setSteps((prev) => [...prev, step]);
      } catch {
        // malformed step — skip
      }
    });

    es.addEventListener("complete", (e) => {
      if (!active) return;
      try {
        const payload = JSON.parse(e.data) as { memo: InvestmentMemo };
        setMemo(payload.memo);
      } catch {
        // no memo in payload — still mark done
      }
      setIsDone(true);
      es.close();
    });

    es.addEventListener("error", (e) => {
      if (!active) return;
      let msg = "Research failed. Please try again.";
      if (e instanceof MessageEvent && e.data) {
        try {
          const payload = JSON.parse(e.data) as { error?: string };
          if (payload.error) msg = payload.error;
        } catch { /* ignore */ }
      }
      setErrorMsg(msg);
      setIsDone(true);
      es.close();
    });

    return () => {
      active = false;
      es.close();
    };
  }, [sessionId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [steps]);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div aria-live="polite" aria-atomic="false">
        <span className="sr-only">
          {isDone
            ? errorMsg
              ? "Research failed."
              : "Research complete — memo ready below."
            : `Researching… ${steps.length} steps so far.`}
        </span>

        {!isDone && (
          <div className="flex items-center gap-3 mb-6">
            <Spinner size={18} />
            <span className="text-sm text-muted">Researching…</span>
          </div>
        )}

        {steps.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-subtle mb-4">
              Agent trace
            </h2>
            <ol className="space-y-3 border-l border-border pl-4">
              {steps.map((step) => (
                <StepRow key={step.index} step={step} />
              ))}
            </ol>
            <div ref={bottomRef} />
          </div>
        )}

        {errorMsg && (
          <div role="alert" className="rounded-lg border border-border bg-surface p-5 space-y-3">
            <p className="text-sm text-danger">{errorMsg}</p>
            <Link href="/" className="text-sm text-accent hover:underline">
              ← Try another search
            </Link>
          </div>
        )}

        {memo && (
          <div className="mt-4">
            <MemoView memo={memo} />
          </div>
        )}
      </div>
    </div>
  );
}
