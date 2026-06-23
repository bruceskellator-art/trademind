export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { getSeededDb } from "@/lib/db/index";
import { getMemo } from "@/lib/db/repositories/memos";
import { MemoView } from "@/components/memo/MemoView";

interface MemoPageProps {
  params: Promise<{ id: string }>;
}

export default async function MemoPage({ params }: MemoPageProps) {
  const { id } = await params;
  const db = getSeededDb();
  const memo = getMemo(db, id);
  if (!memo) notFound();

  return <MemoView memo={memo} />;
}
