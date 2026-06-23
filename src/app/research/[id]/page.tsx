export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { getSeededDb } from "@/lib/db/index";
import { getSession } from "@/lib/db/repositories/sessions";
import { AgentTrace } from "@/components/research/AgentTrace";

interface ResearchPageProps {
  params: Promise<{ id: string }>;
}

export default async function ResearchPage({ params }: ResearchPageProps) {
  const { id } = await params;
  const db = getSeededDb();
  const session = getSession(db, id);
  if (!session) notFound();

  return (
    <div>
      <div className="border-b border-border bg-surface">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-4">
          <h1 className="text-lg font-semibold text-text">
            Research:{" "}
            <span className="font-mono text-accent">{session.ticker}</span>
          </h1>
          <p className="text-sm text-muted mt-0.5 truncate">{session.query}</p>
        </div>
      </div>
      <AgentTrace sessionId={id} />
    </div>
  );
}
