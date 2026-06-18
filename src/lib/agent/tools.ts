import type { AgentDecision, AgentToolName, Evidence } from "@/lib/providers/types";
import type { FilingProvider, MarketDataProvider, NewsProvider } from "@/lib/providers/types";
import type { Source } from "@/lib/domain/types";
import {
  FINANCIAL_SOURCE_ID,
  PRICE_SOURCE_ID,
  calcSourceId,
  filingSourceId,
  newsSourceId,
} from "@/lib/providers/sourceIds";

export interface ToolResult {
  observation: string;
  sources: Source[];
  evidence: Evidence[];
}

export interface ToolProviders {
  market: MarketDataProvider;
  news: NewsProvider;
  filing: FilingProvider;
}

/** Counter object mutated by executeTool to track calculation indices. */
export interface CalcCounter {
  n: number;
}

// ── Safe arithmetic evaluator ────────────────────────────────────────────────
// Supports: integers, decimals, numeric separators (_), +, -, *, /, ()
// NO eval/Function. Returns null on invalid input or division by zero.

type Token =
  | { type: "number"; value: number }
  | { type: "op"; value: "+" | "-" | "*" | "/" }
  | { type: "lparen" }
  | { type: "rparen" };

function tokenize(expr: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (ch === " " || ch === "\t" || ch === "\n") {
      i++;
      continue;
    }
    if (ch === "(") { tokens.push({ type: "lparen" }); i++; continue; }
    if (ch === ")") { tokens.push({ type: "rparen" }); i++; continue; }
    if (ch === "+") { tokens.push({ type: "op", value: "+" }); i++; continue; }
    if (ch === "-") { tokens.push({ type: "op", value: "-" }); i++; continue; }
    if (ch === "*") { tokens.push({ type: "op", value: "*" }); i++; continue; }
    if (ch === "/") { tokens.push({ type: "op", value: "/" }); i++; continue; }
    // Number: digits, dots, underscores
    if (/[0-9]/.test(ch)) {
      let num = "";
      while (i < expr.length && /[0-9._]/.test(expr[i])) {
        if (expr[i] !== "_") num += expr[i];
        i++;
      }
      const parsed = Number(num);
      if (Number.isNaN(parsed)) return null;
      tokens.push({ type: "number", value: parsed });
      continue;
    }
    // Any other character → invalid
    return null;
  }
  return tokens;
}

class Parser {
  private pos = 0;
  constructor(private readonly tokens: Token[]) {}

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token {
    const t = this.tokens[this.pos++];
    if (!t) throw new Error("Unexpected end of expression");
    return t;
  }

  /** expr = term (('+' | '-') term)* */
  parseExpr(): number {
    let left = this.parseTerm();
    while (true) {
      const t = this.peek();
      if (t?.type === "op" && (t.value === "+" || t.value === "-")) {
        this.consume();
        const right = this.parseTerm();
        left = t.value === "+" ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  }

  /** term = factor (('*' | '/') factor)* */
  private parseTerm(): number {
    let left = this.parseFactor();
    while (true) {
      const t = this.peek();
      if (t?.type === "op" && (t.value === "*" || t.value === "/")) {
        this.consume();
        const right = this.parseFactor();
        if (t.value === "/") {
          if (right === 0) throw new Error("Division by zero");
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  }

  /** factor = number | '(' expr ')' | unary_minus factor */
  private parseFactor(): number {
    const t = this.peek();
    if (!t) throw new Error("Unexpected end of expression");

    if (t.type === "number") {
      this.consume();
      return t.value;
    }

    if (t.type === "lparen") {
      this.consume();
      const val = this.parseExpr();
      const closing = this.consume();
      if (closing.type !== "rparen") throw new Error("Expected closing paren");
      return val;
    }

    // Unary minus
    if (t.type === "op" && t.value === "-") {
      this.consume();
      return -this.parseFactor();
    }

    // Unary plus
    if (t.type === "op" && t.value === "+") {
      this.consume();
      return this.parseFactor();
    }

    throw new Error(`Unexpected token: ${JSON.stringify(t)}`);
  }
}

export function safeEval(expression: string): number | null {
  try {
    const tokens = tokenize(expression);
    if (!tokens) return null;
    const parser = new Parser(tokens);
    const result = parser.parseExpr();
    // Ensure all tokens were consumed
    if (parser["pos"] !== tokens.length) return null;
    if (!Number.isFinite(result)) return null;
    return result;
  } catch {
    return null;
  }
}

// ── AGENT_TOOLS metadata ─────────────────────────────────────────────────────

export const AGENT_TOOLS = [
  { name: "get_financial_data", description: "Fetch latest financial snapshot for a ticker." },
  { name: "get_price_history", description: "Retrieve N days of daily closing prices." },
  { name: "search_news", description: "Search recent news articles for a ticker." },
  { name: "fetch_filing", description: "Retrieve the latest SEC filing of a given kind." },
  { name: "search_research_docs", description: "Search internal research documents." },
  { name: "calculate", description: "Evaluate an arithmetic expression safely." },
] as const;

/** Set of valid tool names, used to validate LLM-proposed decisions. */
export const AGENT_TOOL_NAMES: ReadonlySet<string> = new Set(
  AGENT_TOOLS.map((t) => t.name),
);

/** Type guard: is the value a known agent tool name? */
export function isAgentToolName(value: unknown): value is AgentToolName {
  return typeof value === "string" && AGENT_TOOL_NAMES.has(value);
}

// ── Tool execution ────────────────────────────────────────────────────────────

export async function executeTool(
  decision: Extract<AgentDecision, { kind: "tool" }>,
  providers: ToolProviders,
  calcCounter: CalcCounter,
): Promise<ToolResult> {
  const { tool, args } = decision;

  switch (tool) {
    case "get_financial_data": {
      const ticker = String(args.ticker ?? "");
      const snapshot = await providers.market.getSnapshot(ticker);
      const snippet =
        `price=${snapshot.price}, pe=${snapshot.peRatio}, mktCap=${snapshot.marketCap}, ` +
        `rev_growth=${snapshot.revenueGrowthYoY}, gross_margin=${snapshot.grossMargin}, ` +
        `fcf=${snapshot.freeCashFlow}, 52wH=${snapshot.fiftyTwoWeekHigh}, 52wL=${snapshot.fiftyTwoWeekLow}`;
      const source: Source = {
        id: FINANCIAL_SOURCE_ID,
        title: `Financial Snapshot: ${ticker.toUpperCase()}`,
        url: null,
        date: snapshot.asOf,
        kind: "fundamental",
        snippet,
      };
      const evidence: Evidence = {
        sourceId: FINANCIAL_SOURCE_ID,
        kind: "fundamental",
        text: snippet,
      };
      return {
        observation: `Financial data for ${ticker.toUpperCase()}: ${snippet}`,
        sources: [source],
        evidence: [evidence],
      };
    }

    case "get_price_history": {
      const ticker = String(args.ticker ?? "");
      const days = typeof args.days === "number" ? args.days : 130;
      const history = await providers.market.getPriceHistory(ticker, days);
      if (history.length === 0) {
        return {
          observation: `No price history found for ${ticker.toUpperCase()}.`,
          sources: [],
          evidence: [],
        };
      }
      const first = history[0].close;
      const last = history[history.length - 1].close;
      const low = Math.min(...history.map((p) => p.close));
      const high = Math.max(...history.map((p) => p.close));
      const snippet = `Price from ${first.toFixed(2)} to ${last.toFixed(2)}, 52w range ${low.toFixed(2)}-${high.toFixed(2)}`;
      const source: Source = {
        id: PRICE_SOURCE_ID,
        title: `Price History: ${ticker.toUpperCase()} (${days}d)`,
        url: null,
        date: history[history.length - 1].date,
        kind: "price",
        snippet,
      };
      const evidence: Evidence = {
        sourceId: PRICE_SOURCE_ID,
        kind: "price",
        text: snippet,
      };
      return {
        observation: `Price history for ${ticker.toUpperCase()}: ${snippet}`,
        sources: [source],
        evidence: [evidence],
      };
    }

    case "search_news": {
      const ticker = String(args.ticker ?? "");
      const days = typeof args.days === "number" ? args.days : 30;
      const articles = await providers.news.search(ticker, days);
      if (articles.length === 0) {
        return {
          observation: `No news found for ${ticker.toUpperCase()} in the last ${days} days.`,
          sources: [],
          evidence: [],
        };
      }
      const sources: Source[] = articles.map((a) => ({
        id: newsSourceId(a.id),
        title: a.title,
        url: a.url,
        date: a.publishedAt,
        kind: "news" as const,
        snippet: a.snippet,
      }));
      const evidence: Evidence[] = sources.map((s) => ({
        sourceId: s.id,
        kind: "news" as const,
        text: s.snippet,
      }));
      const summary = articles.map((a) => `• ${a.title}: ${a.snippet}`).join("\n");
      return {
        observation: `News for ${ticker.toUpperCase()} (last ${days} days):\n${summary}`,
        sources,
        evidence,
      };
    }

    case "fetch_filing": {
      const ticker = String(args.ticker ?? "");
      const kind = (args.kind as string | undefined) ?? "10-Q";
      const filing = await providers.filing.latest(
        ticker,
        kind as import("@/lib/domain/types").FilingKind,
      );
      if (!filing) {
        return {
          observation: `No ${kind} filing found for ${ticker.toUpperCase()}.`,
          sources: [],
          evidence: [],
        };
      }
      const snippet = filing.text.slice(0, 400);
      const srcId = filingSourceId();
      const source: Source = {
        id: srcId,
        title: `${filing.kind} Filing: ${ticker.toUpperCase()} (${filing.filedAt.slice(0, 10)})`,
        url: filing.url,
        date: filing.filedAt,
        kind: "filing",
        snippet,
      };
      const evidence: Evidence = {
        sourceId: srcId,
        kind: "filing",
        text: snippet,
      };
      return {
        observation: `${filing.kind} filing for ${ticker.toUpperCase()} (filed ${filing.filedAt.slice(0, 10)}): ${snippet}`,
        sources: [source],
        evidence: [evidence],
      };
    }

    case "search_research_docs": {
      const query = String(args.query ?? "");
      return {
        observation: `No internal research documents found matching: "${query}".`,
        sources: [],
        evidence: [],
      };
    }

    case "calculate": {
      const expression = String(args.expression ?? "");
      calcCounter.n += 1;
      const result = safeEval(expression);
      if (result === null) {
        return {
          observation: `Could not evaluate expression: "${expression}". Only arithmetic expressions with +, -, *, /, and parentheses are supported.`,
          sources: [],
          evidence: [],
        };
      }
      const srcId = calcSourceId(calcCounter.n);
      const snippet = `${expression} = ${result}`;
      const source: Source = {
        id: srcId,
        title: `Calculation #${calcCounter.n}`,
        url: null,
        date: null,
        kind: "calculation",
        snippet,
      };
      const evidence: Evidence = {
        sourceId: srcId,
        kind: "calculation",
        text: snippet,
      };
      return {
        observation: `Calculation: ${snippet}`,
        sources: [source],
        evidence: [evidence],
      };
    }

    default: {
      // Unknown tool name — return a well-formed error result instead of crashing.
      return {
        observation: `Unknown tool: ${String(tool)}`,
        sources: [],
        evidence: [],
      };
    }
  }
}
