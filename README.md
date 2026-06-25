# TradeMind

> An **honest** stock-research companion for everyday investors — source-grounded
> investment memos, calibrated confidence, and a public track record.

TradeMind researches a stock _out loud_: you type a ticker or company name, watch an
AI agent pull market data, news, and filings step by step, and get back a
plain-language investment memo with a balanced bull case, bear case, key risks, a
financial snapshot, and an **explicit confidence score**. Crucially, it **tracks its
own predictions over time** and shows you how accurate it has actually been — so its
confidence is something you can verify, not just trust.

> ⚠️ **Not financial advice.** TradeMind is a research and education tool. It does not
> execute trades, manage money, or tell anyone what to buy. It can be wrong. In demo
> mode the data is simulated.

---

## Why it exists

A normal person who wants to understand a stock has bad options: generic chatbots
confidently invent numbers and cite nothing; finance influencers sell hype; pro
research is expensive and jargon-dense. The common failure is **false confidence** —
plausible-sounding analysis with no sources and no accountability.

TradeMind is built around three principles that directly attack that:

1. **Source-grounded, not hallucinated.** Every factual claim in a memo links to a
   real data point, article, or filing. A post-generation **groundedness gate**
   (LLM-as-judge) demotes any claim that can't be traced to its cited evidence into a
   visible _"What we couldn't verify"_ section — facts that don't trace to a source
   never appear as facts.
2. **Honest, _provable_ confidence.** Confidence is computed from data completeness,
   source coverage, and how many claims survived the groundedness gate — so thin-data
   stocks are _structurally_ unable to score high. The public **Track Record** page
   then proves it: "when TradeMind said 70%, it was right ~70% of the time."
3. **Transparent thinking.** You watch the research agent reason and call tools in
   real time. Seeing _how_ a conclusion was reached is what makes it trustworthy.

Full product + engineering spec:
[`docs/specs/2026-06-25-trademind-comprehensive-spec.md`](docs/specs/2026-06-25-trademind-comprehensive-spec.md).
Design tokens & direction: [`docs/design/design-tokens.md`](docs/design/design-tokens.md).

---

## Screenshots

> Running in **demo mode** (zero API keys) with deterministic, simulated data.

### Home — search, watchlist, and a headline track-record stat
![Home](docs/screenshots/01-home-dark.png)

### Watch the agent think (live ReAct trace over SSE)
The research page streams the agent's reasoning — _Thinking → Tool call → Observation
→ Conclusion_ — as it pulls fundamentals, reads news, scans the latest filing, and
does the math, before revealing the memo.
![Agent trace](docs/screenshots/02-research-trace.png)

### The investment memo — an editorial research note
Balanced bull/bear/risks with clickable source chips, a confidence meter, a financial
snapshot with tappable jargon definitions, an honest _"What we couldn't verify"_
section, and a full source list.
![Memo](docs/screenshots/03-memo-nvda.png)

### Track record — calibration you can audit
A reliability diagram: a perfectly calibrated tool sits on the diagonal. Points are
sized by sample count; headline accuracy and Brier score summarize it honestly.
![Track record](docs/screenshots/04-track-record.png)

### Memo history & watchlist · Light theme
| Memos | Watchlist | Light mode |
|---|---|---|
| ![Memos](docs/screenshots/05-memos.png) | ![Watchlist](docs/screenshots/06-watchlist.png) | ![Light](docs/screenshots/07-home-light.png) |

---

## Features

| Feature | What it does for you |
|---|---|
| **Research any stock** | Type a ticker or company name → a full memo |
| **Live agent trace** | Watch the research happen step-by-step (streamed) |
| **Source-grounded memo** | TL;DR, bull/bear/risks, snapshot, sources, confidence |
| **Groundedness gate** | Unverifiable claims are demoted, never stated as fact |
| **Calibrated confidence** | A score that's structurally honest about thin data |
| **Track record** | Public reliability diagram of past predictions |
| **Watchlist** | Follow tickers; see sentiment + confidence at a glance |
| **Plain language + glossary** | Tap jargon (P/E, free cash flow…) for a definition |
| **Demo mode** | The whole app runs with **zero API keys** |
| **Light / dark** | Calm "quiet fintech" theme in both |

---

## Architecture

A single **Next.js 15 (App Router) + TypeScript** app. Route handlers are the backend;
SQLite (via `better-sqlite3`) is the store. Every external dependency sits behind a
**provider interface** with a real implementation and a deterministic **demo**
implementation, selected by environment — so it runs fully offline yet upgrades to
live data when keys are present.

```
UI (React, Tailwind v4)  ──  pages: / · /research/[id] · /memo/[id]
                                     · /memos · /watchlist · /track-record
        │
Route handlers /api/*  ──  research · stream(SSE) · memos · watchlist
        │                  · predictions · calibration · health
        │
Research engine  ──  ReAct agent loop (raw tool-use, no framework)
        │            → memo generator → groundedness gate → confidence
        │            → prediction tracker → calibration
        │
Provider layer (interface + Real | Demo)
   LLM (Anthropic) · MarketData (Stooq) · News (Tavily) · Filings (SEC EDGAR)
        │
SQLite (better-sqlite3) + migrations
```

Key engineering pieces:

- **ReAct agent loop** (`src/lib/agent/`) — raw Anthropic tool-use, no orchestration
  framework. 6 tools (financials, price history, news, filings, RAG, a sandboxed
  calculator), a hard step cap, and stuck-detection.
- **Groundedness gate** (`src/lib/memo/`) — the anti-hallucination spine: claims are
  judged against their cited evidence; unsupported ones become uncertainty flags.
- **Calibration** (`src/lib/analysis/`) — predictions bucketed by confidence; observed
  accuracy vs. predicted, plus a Brier score.
- **Zero-secret demo mode** — `DemoLLMProvider` replays realistic, deterministic
  research for `AAPL`, `NVDA`, `TSLA`, `KO` (and a deterministic fallback for any
  other ticker), so the full experience works with no keys.

---

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:3000 — runs in demo mode, no keys needed
```

That's the whole setup. The app seeds a realistic demo history (memos + resolved
predictions) on first run so the Track Record and memo list are populated.

### Going live (optional)

Copy `.env.example` to `.env.local` and add keys to upgrade individual providers:

```bash
ANTHROPIC_API_KEY=...           # real ReAct agent + memo synthesis + groundedness judge
TAVILY_API_KEY=...              # real news search
TRADEMIND_LIVE_MARKET_DATA=1    # real market data via Stooq (no key needed)
```

Any provider without its key transparently falls back to demo data and adds an
uncertainty flag — the app never hard-fails on a missing dependency. A persistent
**"Demo data"** badge is shown whenever the analysis is simulated.

---

## Development

```bash
pnpm test         # unit + integration (Vitest)
pnpm test:cov     # with coverage (threshold 80%)
pnpm test:e2e     # end-to-end critical journey (Playwright)
pnpm typecheck    # tsc --noEmit
pnpm build        # production build
```

The codebase was built test-first and reviewed phase-by-phase (UI primitives,
providers, the research engine, and the frontend each have unit/integration coverage;
the critical search → trace → memo → watchlist → track-record journey is covered by
Playwright). Demo mode is forced in tests for determinism.

### Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router), React 19 |
| Language | TypeScript (strict) |
| Styling | Tailwind v4 + CSS-variable design tokens |
| Store | SQLite (`better-sqlite3`) |
| LLM | Anthropic Claude (Opus for synthesis, Haiku for the judge) |
| Data | Stooq (prices), Tavily (news), SEC EDGAR (filings) |
| Tests | Vitest, Testing Library, Playwright |

---

## Project layout

```
src/
  app/                  # pages + /api route handlers
  components/
    ui/                 # design-system primitives (Button, Card, ConfidenceMeter…)
    layout/ search/ research/ memo/ memos/ watchlist/ charts/
  lib/
    agent/              # ReAct loop + tools
    memo/               # synthesis, groundedness gate, confidence scoring
    analysis/           # predictions + calibration
    providers/          # interfaces + real/ + demo/ + factory
    db/                 # schema, connection, repositories, seed
    research/           # runResearch service (orchestrates a session)
  fixtures/             # deterministic demo data (companies + fallback)
docs/
  specs/                # product + engineering spec
  design/               # design tokens & direction
  screenshots/          # the images above
```

## License

MIT
