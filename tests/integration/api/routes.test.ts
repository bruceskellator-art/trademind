import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { unlinkSync, existsSync } from "node:fs";
import { __resetDbSingleton } from "@/lib/db/connection";
import { __resetSeededFlag } from "@/lib/db/index";

// Isolated DB per test — must happen before any route import loads the singleton
let dbPath: string;
let counter = 0;

function resetDb(): void {
  counter++;
  dbPath = `/tmp/tm-api-${counter}.db`;
  process.env.TRADEMIND_DB = dbPath;
  __resetDbSingleton();
  __resetSeededFlag();
}

beforeEach(() => {
  resetDb();
});

afterEach(() => {
  __resetDbSingleton();
  if (existsSync(dbPath)) unlinkSync(dbPath);
});

// ── helpers ──────────────────────────────────────────────────────────────────

async function getSeededDbFresh() {
  // Force fresh import each time by using dynamic import with cache-bust
  const { getSeededDb } = await import("@/lib/db/index");
  return getSeededDb();
}

// ── health ───────────────────────────────────────────────────────────────────

describe("GET /api/health", () => {
  it("returns ok with mode demo", async () => {
    const { GET } = await import("@/app/api/health/route");
    const res = await GET();
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data.mode).toBe("demo");
    expect(body.data.status).toBe("ok");
  });
});

// ── research ─────────────────────────────────────────────────────────────────

describe("POST /api/research", () => {
  it("resolves apple to AAPL and returns sessionId + ticker", async () => {
    const { POST } = await import("@/app/api/research/route");
    const req = new Request("http://localhost/api/research", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: "apple" }),
    });
    const res = await POST(req);
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data.ticker).toBe("AAPL");
    expect(typeof body.data.sessionId).toBe("string");
  }, 30_000);

  it("returns 400 for empty query", async () => {
    const { POST } = await import("@/app/api/research/route");
    const req = new Request("http://localhost/api/research", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: "" }),
    });
    const res = await POST(req);
    const body = await res.json();
    expect(res.status).toBe(400);
    expect(body.ok).toBe(false);
  });

  it("returns 400 for missing query field", async () => {
    const { POST } = await import("@/app/api/research/route");
    const req = new Request("http://localhost/api/research", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({}),
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});

describe("GET /api/research/[id]", () => {
  it("returns session + memo after a completed research run", async () => {
    const { POST } = await import("@/app/api/research/route");
    const postRes = await POST(
      new Request("http://localhost/api/research", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: "apple" }),
      }),
    );
    const postBody = await postRes.json();
    const sessionId: string = postBody.data.sessionId;

    const { GET } = await import("@/app/api/research/[id]/route");
    const getRes = await GET(new Request(`http://localhost/api/research/${sessionId}`), {
      params: Promise.resolve({ id: sessionId }),
    });
    const getBody = await getRes.json();
    expect(getRes.status).toBe(200);
    expect(getBody.data.session.status).toBe("complete");
    expect(getBody.data.memo).not.toBeNull();
    expect(getBody.data.memo.ticker).toBe("AAPL");
  }, 30_000);

  it("returns 404 for unknown session id", async () => {
    const { GET } = await import("@/app/api/research/[id]/route");
    const res = await GET(new Request("http://localhost/api/research/nonexistent"), {
      params: Promise.resolve({ id: "nonexistent" }),
    });
    expect(res.status).toBe(404);
  });
});

// ── memos ─────────────────────────────────────────────────────────────────────

describe("GET /api/memos", () => {
  it("lists memos after seeding and after a research run", async () => {
    // Trigger seeding via getSeededDb
    await getSeededDbFresh();

    const { GET } = await import("@/app/api/memos/route");
    const res = await GET(new Request("http://localhost/api/memos"));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThanOrEqual(1);
  });

  it("filters by ticker", async () => {
    await getSeededDbFresh();

    const { GET } = await import("@/app/api/memos/route");
    const res = await GET(new Request("http://localhost/api/memos?ticker=AAPL"));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.data.every((m: { ticker: string }) => m.ticker === "AAPL")).toBe(true);
  });

  it("returns 400 for invalid sentiment value", async () => {
    const { GET } = await import("@/app/api/memos/route");
    const res = await GET(new Request("http://localhost/api/memos?sentiment=nope"));
    expect(res.status).toBe(400);
  });
});

describe("GET /api/memos/[id]", () => {
  it("returns 404 for unknown memo id", async () => {
    const { GET } = await import("@/app/api/memos/[id]/route");
    const res = await GET(new Request("http://localhost/api/memos/nope"), {
      params: Promise.resolve({ id: "nope" }),
    });
    expect(res.status).toBe(404);
  });
});

// ── watchlist ─────────────────────────────────────────────────────────────────

describe("watchlist CRUD", () => {
  it("POST adds a ticker then GET shows it then DELETE removes it", async () => {
    const { POST, GET } = await import("@/app/api/watchlist/route");
    const { DELETE } = await import("@/app/api/watchlist/[ticker]/route");

    const addRes = await POST(
      new Request("http://localhost/api/watchlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ticker: "msft" }),
      }),
    );
    const addBody = await addRes.json();
    expect(addRes.status).toBe(200);
    expect(addBody.data.ticker).toBe("MSFT");

    const listRes = await GET();
    const listBody = await listRes.json();
    expect(listBody.data.some((e: { ticker: string }) => e.ticker === "MSFT")).toBe(true);

    const delRes = await DELETE(new Request("http://localhost/api/watchlist/MSFT"), {
      params: Promise.resolve({ ticker: "MSFT" }),
    });
    const delBody = await delRes.json();
    expect(delRes.status).toBe(200);
    expect(delBody.data.removed).toBe("MSFT");

    const listRes2 = await GET();
    const listBody2 = await listRes2.json();
    expect(listBody2.data.some((e: { ticker: string }) => e.ticker === "MSFT")).toBe(false);
  });

  it("returns 400 for missing ticker in POST", async () => {
    const { POST } = await import("@/app/api/watchlist/route");
    const res = await POST(
      new Request("http://localhost/api/watchlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      }),
    );
    expect(res.status).toBe(400);
  });
});

// ── predictions & calibration ─────────────────────────────────────────────────

describe("GET /api/predictions", () => {
  it("returns predictions array after seeding", async () => {
    await getSeededDbFresh();
    const { GET } = await import("@/app/api/predictions/route");
    const res = await GET();
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);
  });
});

describe("POST /api/predictions/evaluate", () => {
  it("returns ok with resolved count", async () => {
    await getSeededDbFresh();
    const { POST } = await import("@/app/api/predictions/evaluate/route");
    const res = await POST();
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(typeof body.data.resolved).toBe("number");
  });
});

describe("GET /api/calibration", () => {
  it("returns calibration report with totalEvaluated > 0 after seeding", async () => {
    await getSeededDbFresh();
    const { GET } = await import("@/app/api/calibration/route");
    const res = await GET();
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.data.totalEvaluated).toBeGreaterThan(0);
    expect(Array.isArray(body.data.buckets)).toBe(true);
  });
});

// ── stream route ──────────────────────────────────────────────────────────────

describe("GET /api/research/[id]/stream", () => {
  it("returns text/event-stream content-type after a research run", async () => {
    const { POST } = await import("@/app/api/research/route");
    const postRes = await POST(
      new Request("http://localhost/api/research", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ query: "apple" }),
      }),
    );
    const postBody = await postRes.json();
    const sessionId: string = postBody.data.sessionId;

    const { GET } = await import("@/app/api/research/[id]/stream/route");
    const streamRes = await GET(
      new Request(`http://localhost/api/research/${sessionId}/stream`),
      { params: Promise.resolve({ id: sessionId }) },
    );

    expect(streamRes.status).toBe(200);
    expect(streamRes.headers.get("content-type")).toBe("text/event-stream");
  }, 30_000);

  it("returns 404 for unknown session", async () => {
    const { GET } = await import("@/app/api/research/[id]/stream/route");
    const res = await GET(new Request("http://localhost/api/research/ghost/stream"), {
      params: Promise.resolve({ id: "ghost" }),
    });
    expect(res.status).toBe(404);
  });
});
