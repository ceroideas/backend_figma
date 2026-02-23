import { describe, it, expect } from "vitest";
import { evaluateExpression, evaluateBatch } from "../evaluator";

describe("evaluateExpression", () => {
  // Basic math
  it("adds two numbers", () => {
    expect(evaluateExpression("2+3")).toBe(5);
  });

  it("subtracts", () => {
    expect(evaluateExpression("10-4")).toBe(6);
  });

  it("multiplies", () => {
    expect(evaluateExpression("3*4")).toBe(12);
  });

  it("divides", () => {
    expect(evaluateExpression("10/2")).toBe(5);
  });

  it("handles exponentiation with ^", () => {
    expect(evaluateExpression("2^3")).toBe(8);
  });

  it("handles decimal numbers", () => {
    expect(evaluateExpression("1.5+2.5")).toBe(4);
  });

  it("handles negative numbers", () => {
    expect(evaluateExpression("-3+5")).toBe(2);
  });

  // Parentheses
  it("respects parentheses", () => {
    expect(evaluateExpression("(2+3)*(4-1)")).toBe(15);
  });

  it("handles nested parentheses", () => {
    expect(evaluateExpression("((2+3)*2)")).toBe(10);
  });

  // Implicit multiplication
  it("applies implicit multiplication: 5(3)", () => {
    expect(evaluateExpression("5(3)")).toBe(15);
  });

  it("applies implicit multiplication: )(", () => {
    expect(evaluateExpression("(2+3)(4+1)")).toBe(25);
  });

  it("applies implicit multiplication: 2(3+4)", () => {
    expect(evaluateExpression("2(3+4)")).toBe(14);
  });

  // Null handling
  it("converts *null to *1", () => {
    expect(evaluateExpression("5*null")).toBe(5);
  });

  it("converts /null to *1", () => {
    expect(evaluateExpression("10/null")).toBe(10);
  });

  it("converts standalone null to 0", () => {
    expect(evaluateExpression("null")).toBe(0);
  });

  it("converts null in addition to 0", () => {
    expect(evaluateExpression("5+null")).toBe(5);
  });

  // Edge cases
  it("returns null for empty string", () => {
    expect(evaluateExpression("")).toBeNull();
  });

  it("returns null for whitespace-only string", () => {
    expect(evaluateExpression("   ")).toBeNull();
  });

  it("returns null for invalid expression", () => {
    expect(evaluateExpression("abc")).toBeNull();
  });

  it("returns null for division by zero (Infinity)", () => {
    expect(evaluateExpression("1/0")).toBeNull();
  });
});

describe("evaluateBatch", () => {
  it("evaluates multiple expressions", () => {
    const results = evaluateBatch(["2+3", "10/2", ""]);
    expect(results).toEqual([5, 5, null]);
  });

  it("returns empty array for empty input", () => {
    expect(evaluateBatch([])).toEqual([]);
  });
});
