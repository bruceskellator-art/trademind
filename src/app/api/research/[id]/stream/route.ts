import { getSeededDb } from "@/lib/db/index";
import { getSession } from "@/lib/db/repositories/sessions";
import { getMemoBySession } from "@/lib/db/repositories/memos";

const STEP_DELAY_MS = 180;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params;
  const db = getSeededDb();
  const session = getSession(db, id);

  if (!session) {
    return new Response("Session not found", { status: 404 });
  }

  const stream = new ReadableStream({
    async start(controller) {
      const encoder = new TextEncoder();
      const enqueue = (text: string): void => {
        controller.enqueue(encoder.encode(text));
      };

      try {
        for (const step of session.agentTrace) {
          await new Promise<void>((resolve) => setTimeout(resolve, STEP_DELAY_MS));
          enqueue(`event: step\ndata: ${JSON.stringify(step)}\n\n`);
        }

        const memo = getMemoBySession(db, id);
        enqueue(`event: complete\ndata: ${JSON.stringify({ memo })}\n\n`);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Stream error";
        enqueue(`event: error\ndata: ${JSON.stringify({ error: message })}\n\n`);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
    },
  });
}
