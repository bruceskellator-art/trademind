import { describe, it, expect } from "vitest";
import { extractJsonObject } from "@/lib/providers/real/RealLLMProvider";

describe("extractJsonObject", () => {
  it("extracts the first balanced object ignoring trailing prose", () => {
    const text = `{"kind":"final","thought":"done"} and here is some extra commentary.`;
    expect(extractJsonObject(text)).toBe('{"kind":"final","thought":"done"}');
  });

  it("strips leading prose and code fences", () => {
    const text = 'Here is the answer:\n```json\n{"grounded":true,"reason":"ok"}\n```';
    expect(extractJsonObject(text)).toBe('{"grounded":true,"reason":"ok"}');
  });

  it("handles nested objects, returning the full top-level object", () => {
    const text = '{"a":{"b":1},"c":2} trailing';
    expect(extractJsonObject(text)).toBe('{"a":{"b":1},"c":2}');
  });

  it("ignores braces inside string values", () => {
    const text = '{"note":"a } brace and a { brace inside string"} after';
    expect(extractJsonObject(text)).toBe(
      '{"note":"a } brace and a { brace inside string"}',
    );
  });

  it("handles escaped quotes inside strings", () => {
    const text = '{"q":"she said \\"hi\\""} done';
    expect(extractJsonObject(text)).toBe('{"q":"she said \\"hi\\""}');
  });

  it("returns the FIRST object when multiple are present", () => {
    const text = '{"first":1} {"second":2}';
    expect(extractJsonObject(text)).toBe('{"first":1}');
  });

  it("returns null when no balanced object exists", () => {
    expect(extractJsonObject("no json here")).toBeNull();
    expect(extractJsonObject('{"unterminated":')).toBeNull();
  });

  it("produces valid parseable JSON for downstream JSON.parse", () => {
    const text = 'prefix {"kind":"tool","args":{"x":[1,2,3]}} suffix';
    const extracted = extractJsonObject(text);
    expect(extracted).not.toBeNull();
    expect(() => JSON.parse(extracted as string)).not.toThrow();
  });
});
