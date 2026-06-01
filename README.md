# TradeMind

> AI-powered financial research agent that thinks out loud.

TradeMind autonomously researches stocks — pulling financial data, news, SEC filings, and earnings transcripts — then synthesizes a structured investment memo with bull/bear cases and explicit confidence scores. It tracks its own predictions over time and measures calibration.

**Status:** Specification phase. Implementation incoming.

## Why

Generic LLM financial analysis hallucinates facts and expresses false confidence. TradeMind is built around two principles:

1. **Source-grounded analysis.** Every claim in a memo cites a real data point, article, or filing. No invented facts.
2. **Honest uncertainty.** Confidence scores are calibrated — tracked against real outcomes so you can measure whether the system's confidence is meaningful.

## The Stack

Python + FastAPI backend, Next.js frontend, Postgres + Qdrant, Anthropic + OpenAI APIs. ReAct agent loop built on raw tool-use calls — no LangChain.

## The Spec

See [docs/specs/2026-06-22-trademind-design.md](docs/specs/2026-06-22-trademind-design.md) for the full design.

## Roadmap

- **Phase 0** — Project skeleton
- **Phase 1** — Data fetcher (yfinance, news, SEC EDGAR)
- **Phase 2** — Research agent loop with multi-tool use
- **Phase 3** — Memo generator with groundedness check
- **Phase 4** — Prediction tracker + calibration dashboard
- **Phase 5** — Streaming UI + observability

## License

MIT
