# TradeMind — Comprehensive Product & Engineering Specification

**Date:** 2026-06-25
**Status:** Authoritative v2 (supersedes `2026-06-22-trademind-design.md`)
**Author:** Bruce Ong

> ⚠️ **Not financial advice.** TradeMind is a research and education tool. Every
> output carries an explicit disclaimer. It does not execute trades, manage money,
> or tell anyone what to buy.

---

## 0. Executive Summary

TradeMind is an **honest stock-research companion for everyday investors**. You type
a ticker or a company name; TradeMind researches it out loud — pulling market data,
news, and filings — and produces a plain-language investment memo with a balanced
bull case, bear case, key risks, a financial snapshot, and an **explicit, calibrated
confidence score**. Crucially, it **tracks its own predictions over time** and shows
you its track record, so its confidence is something you can verify rather than just
trust.

The product exists to solve a real problem for real people, described next.

---

## 1. The Problem (Everyday-User Lens)

A retail investor who wants to understand a stock today has bad options:

| Source | Problem |
|---|---|
| Generic chatbots (ChatGPT, etc.) | Confidently invent numbers and price targets; cite nothing; have no memory of whether they were ever right. "False confidence" is the default failure mode. |
| Finance influencers / Reddit | Hype and vibes, rarely balanced, almost never sourced. |
| Pro research (Bloomberg, sell-side) | Expensive, jargon-dense, inaccessible to a normal person. |
| Doing it yourself | Hours of reading 10-Ks, earnings calls, and news you don't have time for. |

The unifying gap: **there is no free tool that gives a normal person balanced,
source-grounded, plain-language research that is honest about its own uncertainty —
and can prove that honesty.**

### 1.1 Who it's for

- **Primary:** A curious retail investor (the "weekend portfolio" person) who wants a
  fast, trustworthy second opinion before they dig deeper — not a day trader.
- **Secondary:** A finance student or new analyst who wants a structured starting
  point and a worked example of balanced analysis.

### 1.2 The core value propositions

1. **Source-grounded, not hallucinated.** Every factual claim links to a real data
   point, article, or filing. If TradeMind can't verify something, it says so out
   loud in a "What we couldn't verify" section instead of inventing it.
2. **Honest, *provable* confidence.** Confidence scores are calibrated against real
   outcomes. The public **Track Record** page shows: "When TradeMind said it was 80%
   confident, it was right X% of the time." This is the trust differentiator.
3. **Plain language by default.** Memos read like a smart friend explaining a stock,
   with an optional jargon glossary — not like a sell-side PDF.
4. **Transparent thinking.** You watch the research agent work in real time. Seeing
   *how* a conclusion was reached is what makes it trustworthy, not a black box.
5. **Free and accessible.** Runs on free data sources; runs locally with no API keys
   in a fully-functional demo mode.

### 1.3 What success looks like (user outcomes)

- A first-time user types `AAPL`, and within ~90 seconds has a memo they understand,
  can verify by clicking sources, and trust because they can see the track record.
- A returning user keeps a small **watchlist** and checks back; the track record and
  re-runnable research make TradeMind a habitual "first stop."
- A skeptical user clicks into "What we couldn't verify" and "How accurate is this?"
  and comes away believing the tool is honest with them.

---

## 2. Product Scope

### 2.1 In scope (v1 — this build)

| # | Feature | Everyday-user benefit |
|---|---|---|
| F1 | **Research any stock** — ticker or company-name search | Zero-friction entry point |
| F2 | **Live agent trace** — watch research happen step-by-step (streamed) | Transparency → trust |
| F3 | **Investment memo** — TL;DR, bull/bear, risks, financial snapshot, sources, confidence, uncertainty flags | The core deliverable |
| F4 | **Plain-language + glossary** — jargon terms are tappable for definitions | Accessibility |
| F5 | **Watchlist** — save tickers, see them on the home dashboard | Reason to return |
| F6 | **Track Record (calibration)** — public page proving confidence is meaningful | The trust differentiator |
| F7 | **Memo history** — browse/filter past memos by ticker, sentiment, date | Continuity |
| F8 | **Demo mode** — full experience with zero API keys via realistic fixtures | Instant evaluation |

### 2.2 Out of scope (v1)

- Trade execution / brokerage integration (and we will never do this — see disclaimer).
- Real-time tick streaming, options, portfolio P&L, multi-account.
- User auth / multi-tenant accounts (v1 is single-user / local; data is local SQLite).
- Mobile native apps (responsive web only).

### 2.3 Explicitly deferred to v2 (designed-for, not built)

- Side-by-side stock comparison (the architecture supports it; UI deferred).
- Auth + cloud sync of watchlist.
- Scheduled re-research + alerts ("AAPL thesis changed materially").

---

## 3. Architecture

### 3.1 Stack decision (and why it changed from v1)

The v1 spec proposed Python/FastAPI + Next.js + Postgres + Qdrant + Docker Compose.
**v2 consolidates to a single Next.js 15 (App Router) full-stack TypeScript app.**

Rationale:

- **Deliverability & testability.** One toolchain (pnpm + Vitest + Playwright) makes
  a *fully tested, working, screenshotable* deliverable realistic. Two services, two
  languages, and four infra dependencies multiply the ways an autonomous build breaks.
- **Zero-config runnability.** SQLite (via `better-sqlite3`) replaces Postgres; a
  pluggable in-process vector index replaces Qdrant. `pnpm dev` just works.
- **The agent loop is first-class in TS.** The Anthropic TypeScript SDK supports
  tool-use / function-calling natively; the ReAct loop ("no framework, raw tool-use
  calls") ports directly.
- **Edge-deployable.** A single Next.js app deploys to Vercel/Node trivially.

The *intent* of v1 is fully preserved: raw tool-use ReAct loop (no LangChain),
source-grounded memos, calibration tracking, full observability.

### 3.2 High-level diagram

```
┌──────────────────────────────────────────────────────────┐
│  Next.js 15 App Router (TypeScript, React, Tailwind v4)    │
│                                                            │
│  UI Layer  ── pages: / · /research/[id] · /memo/[id]       │
│               · /watchlist · /track-record · /memos        │
│                          │                                 │
│  Route Handlers (the "backend")  /api/*                    │
│       research · memos · predictions · calibration ·       │
│       watchlist · stream (SSE)                             │
│                          │                                 │
│  ┌────────────┬──────────┴──────────┬──────────────────┐  │
│  │ Research   │  Memo Generator      │ Prediction       │  │
│  │ Agent      │  + Groundedness      │ Tracker +        │  │
│  │ (ReAct)    │  Check               │ Calibration      │  │
│  └─────┬──────┴──────────┬───────────┴────────┬─────────┘  │
│        │                 │                     │           │
│  ┌─────▼─────────────────▼─────────────────────▼────────┐  │
│  │ Provider Layer (interface + Real & Demo impls)        │  │
│  │   LLMProvider · MarketDataProvider · NewsProvider ·   │  │
│  │   FilingProvider · VectorIndex                        │  │
│  └─────┬─────────────────────────────────────────────────┘ │
│        │                                                    │
│  ┌─────▼──────────────────────────────────────────────┐    │
│  │ Persistence: SQLite (better-sqlite3) + migrations   │    │
│  └─────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────┘
```

### 3.3 Provider abstraction (the key to demo mode)

Every external dependency sits behind a TypeScript interface with **two
implementations**: `Real*` (calls the live API) and `Demo*` (returns deterministic,
realistic fixtures). A factory selects the implementation per provider based on
environment:

- `ANTHROPIC_API_KEY` present → `RealLLMProvider` (Claude `claude-opus-4-8` for memo
  synthesis, `claude-haiku-4-5` for the groundedness check); else `DemoLLMProvider`.
- `MARKET_DATA` enabled → real market data (Stooq/Yahoo public CSV, no key needed);
  else `DemoMarketDataProvider`.
- `TAVILY_API_KEY` present → real news search; else `DemoNewsProvider`.

A `TRADEMIND_MODE=demo` env var forces all-demo regardless of keys (used by CI, E2E,
and screenshots for determinism). The home page shows a small **"Demo data" badge**
when running in demo mode so users are never misled — this honesty is itself a
product principle.

```ts
interface LLMProvider {
  // ReAct step: returns either tool calls or a final answer
  step(input: AgentStepInput): Promise<AgentStepOutput>;
  // Structured memo synthesis (forced tool / JSON schema)
  synthesizeMemo(input: MemoSynthesisInput): Promise<InvestmentMemo>;
  // LLM-as-judge groundedness verdict for a single claim
  judgeGroundedness(claim: string, evidence: Evidence[]): Promise<GroundednessVerdict>;
}

interface MarketDataProvider {
  getSnapshot(ticker: string): Promise<FinancialSnapshot>;
  getPriceHistory(ticker: string, days: number): Promise<PricePoint[]>;
  resolveSymbol(query: string): Promise<SymbolMatch[]>; // company name → ticker
}

interface NewsProvider {
  search(ticker: string, days: number): Promise<NewsArticle[]>;
}

interface FilingProvider {
  latest(ticker: string, kind: FilingKind): Promise<Filing | null>;
}

interface VectorIndex {
  upsert(docs: Chunk[]): Promise<void>;
  query(embedding: number[], k: number): Promise<Chunk[]>;
}
```

---

## 4. Data Model (SQLite)

Schemas use TEXT for UUIDs and ISO-8601 timestamps; JSON columns store structured
sub-objects validated by Zod at the boundary.

```sql
-- A single research run
CREATE TABLE research_sessions (
  id            TEXT PRIMARY KEY,
  ticker        TEXT NOT NULL,
  query         TEXT NOT NULL,
  status        TEXT NOT NULL CHECK (status IN ('running','complete','failed')),
  agent_trace   TEXT NOT NULL DEFAULT '[]',  -- JSON: AgentStep[]
  mode          TEXT NOT NULL,               -- 'demo' | 'live'
  error         TEXT,
  created_at    TEXT NOT NULL,
  completed_at  TEXT
);

-- The produced memo
CREATE TABLE investment_memos (
  id                 TEXT PRIMARY KEY,
  session_id         TEXT NOT NULL REFERENCES research_sessions(id),
  ticker             TEXT NOT NULL,
  company_name       TEXT NOT NULL,
  sector             TEXT,
  summary            TEXT NOT NULL,
  bull_case          TEXT NOT NULL,  -- JSON: MemoPoint[]
  bear_case          TEXT NOT NULL,  -- JSON: MemoPoint[]
  key_risks          TEXT NOT NULL,  -- JSON: MemoPoint[]
  financial_snapshot TEXT NOT NULL,  -- JSON: FinancialSnapshot
  overall_sentiment  TEXT NOT NULL CHECK (overall_sentiment IN ('bullish','neutral','bearish')),
  confidence_score   REAL NOT NULL CHECK (confidence_score BETWEEN 0 AND 1),
  uncertainty_flags  TEXT NOT NULL DEFAULT '[]', -- JSON: string[]
  sources            TEXT NOT NULL,  -- JSON: Source[]
  created_at         TEXT NOT NULL
);
CREATE INDEX idx_memos_ticker ON investment_memos(ticker);
CREATE INDEX idx_memos_created ON investment_memos(created_at);

-- Directional predictions extracted from memos, scored later
CREATE TABLE predictions (
  id              TEXT PRIMARY KEY,
  memo_id         TEXT NOT NULL REFERENCES investment_memos(id),
  ticker          TEXT NOT NULL,
  prediction_type TEXT NOT NULL,  -- 'price_direction_30d' | 'price_direction_90d'
  predicted_value TEXT NOT NULL,  -- 'up' | 'down' | 'flat'
  baseline_price  REAL,           -- price at prediction time
  confidence      REAL NOT NULL CHECK (confidence BETWEEN 0 AND 1),
  horizon_days    INTEGER NOT NULL,
  made_at         TEXT NOT NULL,
  evaluate_at     TEXT NOT NULL,  -- made_at + horizon
  evaluated_at    TEXT,
  actual_value    TEXT,
  actual_price    REAL,
  was_correct     INTEGER         -- 0 | 1 | NULL (unevaluated)
);
CREATE INDEX idx_pred_evaluate ON predictions(evaluate_at) WHERE evaluated_at IS NULL;

-- User's followed tickers (single-user v1)
CREATE TABLE watchlist (
  ticker     TEXT PRIMARY KEY,
  added_at   TEXT NOT NULL,
  note       TEXT
);

-- Full LLM observability
CREATE TABLE llm_calls (
  id           TEXT PRIMARY KEY,
  session_id   TEXT REFERENCES research_sessions(id),
  purpose      TEXT NOT NULL,  -- 'agent_step' | 'memo_synthesis' | 'groundedness'
  model        TEXT NOT NULL,
  input_tokens INTEGER,
  output_tokens INTEGER,
  latency_ms   INTEGER,
  cost_usd     REAL,
  called_at    TEXT NOT NULL
);
```

### 4.1 Core domain types (Zod-validated)

```ts
type MemoPoint = {
  point: string;          // plain-language claim
  confidence: number;     // 0..1
  sourceIds: string[];    // must be non-empty for stated facts
};

type Source = {
  id: string;             // stable within a memo, referenced by MemoPoint.sourceIds
  title: string;
  url: string | null;
  date: string | null;
  kind: 'price' | 'fundamental' | 'news' | 'filing' | 'calculation';
  snippet: string;        // the exact evidence used
};

type FinancialSnapshot = {
  price: number; currency: string;
  marketCap: number | null;
  peRatio: number | null;
  revenueGrowthYoY: number | null;
  grossMargin: number | null;
  freeCashFlow: number | null;
  fiftyTwoWeekHigh: number | null;
  fiftyTwoWeekLow: number | null;
  asOf: string;
};
```

---

## 5. The Research Agent (ReAct loop)

**Pattern:** Reason → Act → Observe, repeated, on **raw Anthropic tool-use calls** —
no orchestration framework.

**Tools exposed to the model:**

| Tool | Backed by | Returns |
|---|---|---|
| `get_financial_data(ticker)` | MarketDataProvider | FinancialSnapshot |
| `get_price_history(ticker, days)` | MarketDataProvider | PricePoint[] |
| `search_news(ticker, days)` | NewsProvider | NewsArticle[] |
| `fetch_filing(ticker, kind)` | FilingProvider | Filing text (chunked → vector index) |
| `search_research_docs(query)` | VectorIndex | relevant chunks (RAG) |
| `calculate(expression)` | safe math evaluator | number |

**Loop control:**

1. System prompt frames the task: balanced, source-grounded, honest about gaps.
2. Agent calls tools iteratively. **Hard cap: 12 steps.**
3. Each step (thought, tool, args, observation, timing) is appended to `agent_trace`
   and emitted over SSE for the live UI.
4. **Stuck detection:** identical (tool, args) called twice → inject a nudge; third
   identical call → force terminate.
5. **Context management:** raw filings/articles are chunked into the VectorIndex; the
   agent retrieves via `search_research_docs` rather than holding full docs in
   context. A rolling summary is maintained across iterations.
6. Terminates when the model signals `ready_to_write_memo` or the step cap is hit.

**Determinism for tests/demo:** `DemoLLMProvider` plays back a scripted but realistic
trace for known fixture tickers (`AAPL`, `NVDA`, `TSLA`, `KO`), so the live trace
animation, memo, and predictions are fully reproducible without network or keys.

---

## 6. Memo Generator & Groundedness Check

1. After the agent terminates, the gathered evidence (snapshot + retrieved chunks +
   sources) is passed to `synthesizeMemo`, which returns an `InvestmentMemo` via a
   forced JSON schema (no free-form prose that could drift).
2. **Groundedness gate (LLM-as-judge):** every `MemoPoint` is checked against its
   cited `Source.snippet`s by `judgeGroundedness`. A point whose claim isn't
   supported by its sources is **demoted**: removed from bull/bear/risks and surfaced
   in `uncertainty_flags` ("Could not verify: …"). This is the anti-hallucination
   spine — facts that don't trace to evidence never appear as facts.
3. Overall `confidence_score` is computed from: data completeness (did we get
   fundamentals? recent news? a filing?), agreement among sources, and the share of
   points that passed the groundedness gate. Low-data tickers get low confidence by
   construction — the system is *structurally* unable to be confidently wrong.

---

## 7. Prediction Tracker & Calibration

- On memo creation, directional predictions (`price_direction_30d`,
  `price_direction_90d`) are derived from `overall_sentiment` + confidence and stored
  with `baseline_price` and `evaluate_at`.
- An **evaluation routine** (`/api/predictions/evaluate`, idempotent; invokable on a
  schedule or on demand) finds predictions past `evaluate_at`, fetches the actual
  price, sets `actual_value` / `was_correct`.
- **Calibration** (`/api/calibration`): predictions are bucketed by confidence
  decile; for each bucket we report `predicted ~confidence` vs `observed accuracy`
  and `n`. This powers the public **Track Record** page (a reliability diagram).
- Demo mode seeds a realistic history of resolved predictions so the Track Record
  page is populated and meaningful on first run.

---

## 8. API Surface (Route Handlers)

```
POST   /api/research                 Start a research session
         body: { query: string }      → resolves to ticker, creates session
         returns: { sessionId, ticker }
GET    /api/research/[id]/stream     SSE: agent steps + final memo event
GET    /api/research/[id]            Session status + full trace (poll fallback)
GET    /api/memos                    List memos (?ticker= &sentiment= &limit=)
GET    /api/memos/[id]               Full memo
GET    /api/watchlist                List watched tickers (+ latest memo summary)
POST   /api/watchlist                Add ticker  body: { ticker }
DELETE /api/watchlist/[ticker]       Remove ticker
GET    /api/predictions              List predictions + outcomes
POST   /api/predictions/evaluate     Resolve due predictions (idempotent)
GET    /api/calibration              Reliability buckets + headline accuracy
GET    /api/health                   Liveness + current mode (demo|live)
```

**Response envelope** (per global patterns): `{ ok: boolean, data: T | null, error: string | null, meta?: {...} }`.

All inputs validated with **Zod** at the handler boundary; invalid input → 400 with a
clear message. Errors are never swallowed; server logs carry full context, clients
get user-safe messages.

---

## 9. Frontend

### 9.1 Routes & purpose

| Route | Purpose | Headline component |
|---|---|---|
| `/` | Search + watchlist dashboard + "Demo data" badge + headline track-record stat | SearchHero, WatchlistGrid |
| `/research/[id]` | Live agent trace stream → reveals memo when ready | AgentTrace, MemoView |
| `/memo/[id]` | Full memo (shareable/permalinked) | MemoView |
| `/memos` | History, filter by ticker/sentiment/date | MemoTable |
| `/watchlist` | Manage watched tickers | WatchlistManager |
| `/track-record` | Calibration reliability diagram + plain-language explainer | ReliabilityChart |

### 9.2 Signature UX moments

- **Watching the agent think.** `/research/[id]` streams steps with a typewriter/step
  reveal ("Pulling AAPL fundamentals…", "Found 8 articles, reading the latest
  10-Q…", "Checking P/E vs sector…"). Motion is subtle, respects
  `prefers-reduced-motion`. This is the demo centerpiece.
- **Confidence, visualized honestly.** A confidence meter with a label
  ("Moderate — based on limited recent news") and a link to the Track Record so the
  number is grounded in evidence of past accuracy.
- **Sources you can click.** Every MemoPoint shows source chips; clicking scrolls to
  the source with its exact snippet. Verifiability is one tap away.
- **"What we couldn't verify."** A first-class, non-hidden section. Honesty as a
  feature, not fine print.
- **Glossary tooltips.** Jargon ("P/E ratio", "free cash flow") is dotted-underlined;
  tap for a one-sentence plain-language definition.

### 9.3 Accessibility (WCAG 2.2 AA — non-negotiable)

- All interactive elements keyboard-reachable with visible focus rings (token-driven).
- Color is never the sole carrier of meaning (sentiment also uses icon + label).
- Contrast ≥ 4.5:1 for text; verified against the token palette.
- Live agent trace uses an `aria-live="polite"` region.
- Charts have text/table equivalents.

---

## 10. Design System

Design tokens are defined in `docs/design/design-tokens.md` and implemented as CSS
custom properties + Tailwind v4 `@theme` in `app/globals.css`. The direction:
**a calm, trustworthy "quiet fintech" aesthetic** — restrained, data-first, legible,
the opposite of hype. Tokens cover color (with semantic sentiment scales),
typography (tabular numerals for figures), spacing, radii, shadows, and motion
durations/easings. See §Design Tokens deliverable.

---

## 11. Testing Strategy (target ≥ 80% coverage)

| Layer | Tool | What |
|---|---|---|
| Unit | Vitest | Providers (demo determinism), agent loop control (step cap, stuck detection), groundedness demotion logic, confidence computation, calibration bucketing, Zod schemas, price-direction scoring |
| Integration | Vitest + supertest-style route testing | Each `/api/*` handler against an in-memory SQLite, in demo mode |
| Component | Vitest + Testing Library | MemoView, ConfidenceMeter, AgentTrace, ReliabilityChart, SourceChip |
| E2E | Playwright | Full journey: search → watch trace → read memo → click source → add to watchlist → view track record. Run in `TRADEMIND_MODE=demo`. |

TDD where it pays: agent control logic, groundedness gate, calibration math get tests
first. Coverage enforced in CI config; each implementation phase ends green before the
next begins.

---

## 12. Implementation Phases (each ends tested + reviewed)

| Phase | Deliverable | Exit criteria |
|---|---|---|
| **P0** | Comprehensive spec + design tokens | This doc + tokens approved |
| **P1** | Scaffold: Next.js 15 + TS + Tailwind v4 + design tokens wired + UI primitives + test/lint tooling | `pnpm dev` renders themed shell; primitives unit-tested; reviewed |
| **P2** | Persistence (SQLite + migrations) + provider layer + demo fixtures | Providers return validated data in demo mode; unit-tested; reviewed |
| **P3** | Research agent loop + memo generator + groundedness + prediction/calibration logic | Demo research produces a grounded memo + predictions; unit-tested; reviewed |
| **P4** | API route handlers + all frontend pages + SSE streaming | Full app runs in demo mode; integration + component tests; reviewed |
| **P5** | E2E journey + screenshots + README | Playwright green; screenshots captured; README documents the product |

Cheaper agents (Sonnet 4.6) implement well-scoped chunks; this orchestrator writes the
spec/tokens, reviews every phase (via `code-reviewer` / `typescript-reviewer` /
`security-reviewer`), and integrates.

---

## 13. Non-Functional Requirements

- **Runs with zero secrets** (demo mode) — `pnpm i && pnpm dev` is the whole setup.
- **No secret ever hardcoded**; keys read from env, presence validated at startup,
  absence degrades gracefully to demo.
- **Immutability** in domain logic (no in-place mutation of memos/traces).
- **Files < 800 lines, functions < 50 lines**, organized by feature.
- **Graceful degradation:** a failing provider (e.g., news API down) reduces
  confidence and adds an uncertainty flag rather than failing the whole memo.

---

## 14. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Real market/news APIs flaky or rate-limited | Demo mode is the default; real providers wrapped with timeout + fallback to demo for that provider, with an uncertainty flag |
| LLM hallucination | Groundedness gate demotes unsupported claims; forced JSON schema; sources required |
| Users mistaking demo data for real | Persistent "Demo data" badge + per-memo mode label |
| Users treating output as financial advice | Disclaimer on every memo + footer; no price-target language framed as advice |
| Calibration looks bad early (few resolved predictions) | Track Record page states n and "still learning" when sample is small; honest by design |

---

## 15. Disclaimer (shipped in-product)

> TradeMind is an automated research and education tool. It is **not financial
> advice**, not a recommendation to buy or sell any security, and may be wrong.
> Data may be delayed, incomplete, or — in demo mode — simulated. Always do your own
> research and consult a licensed professional before investing.
