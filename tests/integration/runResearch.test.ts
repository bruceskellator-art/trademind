import { describe, it, expect, beforeEach } from "vitest";
import { runResearch } from "@/lib/research/runResearch";
import { openDatabase } from "@/lib/db/connection";
import { getMemoBySession } from "@/lib/db/repositories/memos";
import { listDuePredictions } from "@/lib/db/repositories/predictions";
import type { DB } from "@/lib/db/connection";

let db: DB;

beforeEach(() => {
  db = openDatabase(":memory:");
});

describe("runResearch integration", () => {
  it("resolves 'apple' to AAPL and completes with a memo and 2 predictions", async () => {
    const { session, memo } = await runResearch(db, "apple", {
      now: "2026-06-20T00:00:00.000Z",
    });
    expect(session.status).toBe("complete");
    expect(session.ticker).toBe("AAPL");

    const persistedMemo = getMemoBySession(db, session.id);
    expect(persistedMemo).not.toBeNull();
    expect(persistedMemo!.ticker).toBe("AAPL");

    const futureDue = listDuePredictions(db, "2030-01-01T00:00:00.000Z");
    expect(futureDue.length).toBeGreaterThanOrEqual(2);

    expect(memo.ticker).toBe("AAPL");
  }, 30000);

  it("unknown ticker ZZZZ completes with low confidence", async () => {
    const { session, memo } = await runResearch(db, "ZZZZ", {
      now: "2026-06-20T00:00:00.000Z",
    });
    expect(session.status).toBe("complete");
    expect(memo.ticker).toBe("ZZZZ");
    expect(memo.confidenceScore).toBeLessThan(0.5);
  }, 30000);
});
