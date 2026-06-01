# TradeMind — Design Specification

> ⚠️ **SUPERSEDED.** This is the original quick spec. The authoritative design is now
> [`2026-06-25-trademind-comprehensive-spec.md`](./2026-06-25-trademind-comprehensive-spec.md).
> Kept for history.

**Date:** 2026-06-22
**Status:** Superseded by v2 (2026-06-25)
**Author:** Bruce Ong

---

## 1. Overview

### 1.1 What TradeMind Is

TradeMind is an AI-powered financial research agent. Given a stock ticker, market thesis, or natural language query, it autonomously:

1. Retrieves financial data (price history, fundamentals, ratios)
2. Scrapes and synthesizes recent news, filings, and earnings call transcripts
3. Generates a structured investment memo with bull and bear cases
4. Scores its own confidence and flags uncertainty explicitly
5. Tracks predictions over time and measures calibration

### 1.2 What TradeMind Is Not

- Not financial advice. Every output includes explicit disclaimers.
- Not a trading bot. It does not execute trades or connect to brokerage APIs.
- Not a real-time system. Analysis is on-demand, not streaming tick data.

### 1.3 Success Criteria

- User can ask "research NVDA" and get a structured memo in under 2 minutes.
- Confidence scores are calibrated — the system's claimed confidence correlates with actual prediction accuracy over time.
- Every factual claim in the memo cites a source (news article, filing, data point).
- The system correctly says "I don't know" rather than hallucinating when data is unavailable.

---

## 2. High-Level Architecture

### 2.1 System Components

```
┌─────────────────────────────────────┐
│         Web Frontend                │
│     (Next.js + React + Tailwind)    │
└───────────────┬─────────────────────┘
                │ REST / SSE
┌───────────────▼─────────────────────┐
│        Backend API (FastAPI)        │
└──┬──────────┬──────────┬────────────┘
   │          │          │
┌──▼──┐  ┌───▼───┐  ┌───▼────┐
│Data │  │Resear-│  │Memo    │
│Fet- │  │ch     │  │Genera- │
│cher │  │Agent  │  │tor     │
└──┬──┘  └───┬───┘  └───┬────┘
   │          │          │
┌──▼──────────▼──────────▼────────────┐
│           Storage Layer             │
│  Postgres (memos, predictions)      │
│  Qdrant (document embeddings)       │
└─────────────────────────────────────┘
```

### 2.2 Component Responsibilities

| Component | Responsibility |
|---|---|
| **Data Fetcher** | Pull structured financial data from APIs (price, fundamentals, earnings dates) |
| **Research Agent** | Autonomous multi-step agent: search news, fetch filings, synthesize findings |
| **Memo Generator** | Produce structured investment memo with bull/bear cases and confidence scores |
| **Storage Layer** | Persist memos, track predictions, store document embeddings for RAG |

### 2.3 Key Design Principles

- **Source-grounded.** Every factual claim in a memo must cite a data point or document.
- **Uncertainty-honest.** The system explicitly models what it doesn't know. Low-data stocks get lower confidence scores, not hallucinated analysis.
- **Observable agent.** Every step of the research agent loop is logged — which tools it called, what it found, why it moved to the next step.
- **Self-evaluating.** Predictions are tracked with timestamps. After 30/60/90 days the system computes calibration: were high-confidence calls more accurate than low-confidence ones?

---

## 3. Data Model

### 3.1 Postgres Schema

```sql
CREATE TABLE research_sessions (
  id UUID PRIMARY KEY,
  ticker TEXT NOT NULL,
  query TEXT NOT NULL,            -- Original user query
  status TEXT NOT NULL CHECK (status IN ('running', 'complete', 'failed')),
  agent_trace JSONB,              -- Full step-by-step agent log
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE investment_memos (
  id UUID PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES research_sessions(id),
  ticker TEXT NOT NULL,
  company_name TEXT,
  sector TEXT,
  summary TEXT NOT NULL,
  bull_case JSONB NOT NULL,       -- [{point: "...", confidence: 0.8, sources: [...]}]
  bear_case JSONB NOT NULL,
  key_risks JSONB NOT NULL,
  financial_snapshot JSONB,       -- P/E, revenue growth, margins, etc.
  overall_sentiment TEXT CHECK (sentiment IN ('bullish', 'neutral', 'bearish')),
  confidence_score FLOAT NOT NULL, -- 0..1 overall confidence
  uncertainty_flags JSONB,        -- Things the agent couldn't find or verify
  sources JSONB NOT NULL,         -- [{title, url, date, kind}]
  prompt_version_id UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE predictions (
  id UUID PRIMARY KEY,
  memo_id UUID NOT NULL REFERENCES investment_memos(id),
  ticker TEXT NOT NULL,
  prediction_type TEXT NOT NULL,  -- 'price_direction_30d', 'earnings_beat', etc.
  predicted_value TEXT,
  confidence FLOAT NOT NULL,
  made_at TIMESTAMPTZ DEFAULT NOW(),
  evaluated_at TIMESTAMPTZ,
  actual_value TEXT,
  was_correct BOOLEAN
);

CREATE TABLE prompt_versions (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  version INT NOT NULL,
  template TEXT NOT NULL,
  model TEXT NOT NULL,
  temperature FLOAT NOT NULL,
  metadata JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (name, version)
);
CREATE UNIQUE INDEX trademind_one_active ON prompt_versions (name) WHERE is_active = TRUE;

CREATE TABLE llm_calls (
  id UUID PRIMARY KEY,
  prompt_version_id UUID REFERENCES prompt_versions(id),
  session_id UUID REFERENCES research_sessions(id),
  rendered_prompt TEXT NOT NULL,
  response TEXT NOT NULL,
  model TEXT NOT NULL,
  input_tokens INT,
  output_tokens INT,
  latency_ms INT,
  cost_usd NUMERIC(10,6),
  called_at TIMESTAMPTZ DEFAULT NOW()
);
```

### 3.2 Vector Store (Qdrant)

| Collection | Content | Used For |
|---|---|---|
| `research_docs` | Chunked news articles, filings, earnings call transcripts | RAG for memo generation |

---

## 4. Component Specifications

### 4.1 Data Fetcher

**Data sources:**
- **Financial data:** Yahoo Finance via `yfinance` (free, no API key) — price history, fundamentals, earnings dates
- **News:** Tavily Search API or NewsAPI — recent articles, press releases
- **SEC filings:** SEC EDGAR full-text search API (free) — 10-K, 10-Q, 8-K
- **Earnings transcripts:** Scraped from Motley Fool / Seeking Alpha (or Wisesheets if budget allows)

**Interface:**
```python
class DataFetcher:
    async def get_financials(self, ticker: str) -> FinancialSnapshot
    async def get_news(self, ticker: str, days: int = 30) -> list[NewsArticle]
    async def get_filing(self, ticker: str, kind: str) -> Filing | None
    async def get_earnings_transcript(self, ticker: str, quarter: str) -> str | None
```

### 4.2 Research Agent

**Pattern:** ReAct (Reason → Act → Observe → repeat), built on raw API tool-use calls.

**Available tools:**
```python
tools = [
    get_financial_data,     # Structured financials from yfinance
    search_news,            # Tavily web search
    fetch_sec_filing,       # SEC EDGAR
    search_research_docs,   # RAG over previously fetched docs
    calculate,              # Python REPL for simple financial math
]
```

**Loop:**
1. Given ticker + user query, agent reasons about what it needs to know
2. Calls tools iteratively until it has enough context (or hits max steps = 15)
3. Each step is logged to `agent_trace` in the session
4. Terminates when: agent signals "ready to write memo" OR max steps reached
5. Stuck detection: if same tool called with same args twice, force terminate

**Context management:**
- Raw documents are chunked and stored in Qdrant
- Agent retrieves relevant chunks via RAG rather than passing full docs
- Running summary maintained across loop iterations to prevent context blowout

### 4.3 Memo Generator

**Output schema:**
```python
class InvestmentMemo(BaseModel):
    company_name: str
    ticker: str
    sector: str
    summary: str                        # 3-4 sentence overview
    bull_case: list[MemoPoint]
    bear_case: list[MemoPoint]
    key_risks: list[MemoPoint]
    financial_snapshot: FinancialSnapshot
    overall_sentiment: Literal["bullish", "neutral", "bearish"]
    confidence_score: float             # 0..1
    uncertainty_flags: list[str]        # What we couldn't verify
    sources: list[Source]

class MemoPoint(BaseModel):
    point: str
    confidence: float
    sources: list[str]                  # Source IDs that support this point
```

**Anti-hallucination:**
- Every `MemoPoint` requires at least one `source` ID
- A groundedness check runs post-generation: each point must trace to a document in `research_docs`
- Points with no traceable source are flagged as `uncertainty_flags`, not stated as facts

### 4.4 Prediction Tracker

- When a memo is generated, key directional predictions are extracted and stored in `predictions`
- A daily job checks predictions past their evaluation window (30/60/90 days)
- Fetches actual price/outcome and marks `was_correct`
- Calibration dashboard shows: for predictions at confidence X, what % were correct?

This is the self-evaluation system — demonstrates the agent is honest about uncertainty, not just confident-sounding.

---

## 5. API Surface

```
POST   /api/research              Start research session for a ticker
       body: {ticker, query}
       returns: {session_id} + SSE stream of agent steps

GET    /api/research/{session_id} Get session status + agent trace
GET    /api/memos                 List all memos
GET    /api/memos/{id}            Full memo detail
GET    /api/predictions           List predictions + outcomes
GET    /api/calibration           Aggregate calibration metrics
GET    /api/admin/calls           LLM call inspector
```

---

## 6. Frontend

| Route | Purpose |
|---|---|
| `/` | Search bar + recent memos |
| `/research/[session_id]` | Live agent trace stream + generated memo |
| `/memos` | All memos, filterable by ticker/sentiment/date |
| `/calibration` | Confidence calibration chart over time |
| `/admin/calls` | LLM observability |

**Key UX detail:** The research session page streams the agent's reasoning steps in real time (SSE) — user sees "Searching news for NVDA…", "Found 8 articles, reading earnings transcript…", "Calculating P/E vs sector median…". This is excellent interview demo material — it makes the agent's thinking visible.

---

## 7. Technical Stack

| Layer | Choice |
|---|---|
| Backend | Python 3.12 + FastAPI |
| Frontend | Next.js 15 + Tailwind |
| Database | Postgres 16 |
| Vector store | Qdrant |
| Financial data | `yfinance`, SEC EDGAR API |
| News/search | Tavily API |
| LLM | Anthropic Claude (primary), OpenAI (comparison) |
| Deployment | Docker Compose |

---

## 8. Implementation Phases

| Phase | Work | Output |
|---|---|---|
| 0 | Skeleton + Docker Compose | Running services |
| 1 | Data fetcher + financial snapshot | Can pull NVDA data |
| 2 | Research agent loop + tool use | Agent runs live |
| 3 | Memo generator + groundedness check | Full memo produced |
| 4 | Prediction tracker + calibration dashboard | Self-evaluation live |
| 5 | Streaming UI + observability | Demo-ready |

---

## 9. What This Demonstrates for FDE Interviews

| Concept | Where It Shows Up |
|---|---|
| **Agentic loops** | ReAct research agent with multi-tool use |
| **Tool use / function calling** | 5 tools, real heterogeneous data sources |
| **RAG** | Research docs → memo generation |
| **Long document handling** | Earnings transcripts, 10-K filings |
| **Context window management** | Running summary, RAG instead of full-doc injection |
| **Uncertainty / calibration** | Confidence scores + prediction tracker |
| **Observability** | Full agent trace logged per session |
| **LLM-as-judge** | Groundedness check on every memo |
| **Self-evaluation** | Predictions tracked and scored over time |

---

## 10. Out of Scope (v1)

- Trade execution / brokerage integration
- Real-time price streaming
- Portfolio management
- Multi-stock comparison
- Options analysis
