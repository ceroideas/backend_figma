import { describe, it, expect } from "vitest";
import {
  buildNodeMap,
  resolveFormulaValue,
  computeCalculatedValues,
  resolveDynamicYears,
  resolveFormulaDisplay,
} from "../parser";
import { evaluateExpression } from "../evaluator";
import type { NodeWithSceneries, ProjectData } from "../types";

// --- Helper factories ---

// Generate deterministic UUIDs for testing
function uuid(n: number): string {
  const hex = n.toString(16).padStart(8, "0");
  return `${hex}-0000-4000-8000-000000000000`;
}

function makeNode(overrides: Partial<NodeWithSceneries> & { id: string }): NodeWithSceneries {
  return {
    projectId: uuid(1),
    parentNodeId: null,
    tier: 0,
    name: `Node ${overrides.id.slice(0, 8)}`,
    description: null,
    type: "CONSTANT",
    distributionShape: null,
    unit: null,
    formula: null,
    newFormula: null,
    hiddenTable: false,
    hiddenNode: false,
    status: 1,
    defaultYear: null,
    lineColor: null,
    defaultGrowth: null,
    defaultGrowthPercentage: null,
    sceneries: [],
    ...overrides,
  };
}

const PROJECT: ProjectData = {
  id: uuid(1),
  yearFrom: 2024,
  yearTo: 2026,
  sceneryNames: ["Base"],
  defaultYear: 2024,
  defaultGrowthPercentage: 5,
};

// --- Tests ---

describe("evaluateExpression", () => {
  it("evaluates basic arithmetic", () => {
    expect(evaluateExpression("2 + 3")).toBe(5);
    expect(evaluateExpression("10 * 2")).toBe(20);
    expect(evaluateExpression("10 / 4")).toBe(2.5);
    expect(evaluateExpression("2 ^ 3")).toBe(8);
  });

  it("handles null in expressions", () => {
    expect(evaluateExpression("5 + null")).toBe(5);
    expect(evaluateExpression("null * 10")).toBe(0);
    expect(evaluateExpression("10/null")).toBe(10); // /null → *1 (no spaces)
    expect(evaluateExpression("10 / null")).toBeNull(); // with spaces, null→0, 10/0=Infinity→null
  });

  it("handles implicit multiplication", () => {
    expect(evaluateExpression("5(3+2)")).toBe(25);
    expect(evaluateExpression("(2)(3)")).toBe(6);
  });

  it("returns null for empty/invalid", () => {
    expect(evaluateExpression("")).toBeNull();
    expect(evaluateExpression("abc")).toBeNull();
  });
});

describe("buildNodeMap", () => {
  it("creates a map from node array", () => {
    const nodes = [makeNode({ id: uuid(1) }), makeNode({ id: uuid(2) }), makeNode({ id: uuid(3) })];
    const map = buildNodeMap(nodes);
    expect(map.size).toBe(3);
    expect(map.get(uuid(1))?.id).toBe(uuid(1));
    expect(map.get(uuid(2))?.id).toBe(uuid(2));
    expect(map.get(uuid(99))).toBeUndefined();
  });
});

describe("resolveFormulaValue", () => {
  it("resolves a simple formula referencing CONSTANT nodes", () => {
    const nodeA = makeNode({
      id: uuid(10),
      name: "Revenue",
      type: "CONSTANT",
      sceneries: [{ id: uuid(100), nodeId: uuid(10), name: "Base", years: { "2024": 100 }, dynamicYears: null, status: 1 }],
    });
    const nodeB = makeNode({
      id: uuid(20),
      name: "Cost",
      type: "CONSTANT",
      sceneries: [{ id: uuid(101), nodeId: uuid(20), name: "Base", years: { "2024": 40 }, dynamicYears: null, status: 1 }],
    });
    const map = buildNodeMap([nodeA, nodeB]);

    // Formula: Revenue - Cost
    const result = resolveFormulaValue([uuid(10), "-", uuid(20)], "Base", "2024", map, PROJECT);
    expect(result).toBe(60);
  });

  it("resolves formulas with multiplication", () => {
    const nodeA = makeNode({
      id: uuid(10),
      type: "CONSTANT",
      sceneries: [{ id: uuid(100), nodeId: uuid(10), name: "Base", years: { "2024": 5 }, dynamicYears: null, status: 1 }],
    });
    const nodeB = makeNode({
      id: uuid(20),
      type: "CONSTANT",
      sceneries: [{ id: uuid(101), nodeId: uuid(20), name: "Base", years: { "2024": 10 }, dynamicYears: null, status: 1 }],
    });
    const map = buildNodeMap([nodeA, nodeB]);

    const result = resolveFormulaValue([uuid(10), "*", uuid(20)], "Base", "2024", map, PROJECT);
    expect(result).toBe(50);
  });

  it("handles missing nodes gracefully (returns 0)", () => {
    const map = buildNodeMap([]);
    const result = resolveFormulaValue([uuid(999), "+", uuid(888)], "Base", "2024", map, PROJECT);
    expect(result).toBe(0);
  });

  it("protects against circular references", () => {
    const nodeA = makeNode({ id: uuid(1), type: "VARIABLE", formula: [uuid(2), "+", uuid(1)] }); // refs node 2 and self
    const nodeB = makeNode({ id: uuid(2), type: "VARIABLE", formula: [uuid(1), "+", uuid(1)] }); // refs node 1 and self
    const map = buildNodeMap([nodeA, nodeB]);

    // Should not stack overflow; circular nodes resolve to 0
    const result = resolveFormulaValue([uuid(1)], "Base", "2024", map, PROJECT);
    expect(result).toBe(0); // circular → 0
  });

  it("resolves VARIABLE nodes recursively", () => {
    const revenue = makeNode({
      id: uuid(10),
      name: "Revenue",
      type: "CONSTANT",
      sceneries: [{ id: uuid(100), nodeId: uuid(10), name: "Base", years: { "2024": 100 }, dynamicYears: null, status: 1 }],
    });
    const cost = makeNode({
      id: uuid(20),
      name: "Cost",
      type: "CONSTANT",
      sceneries: [{ id: uuid(101), nodeId: uuid(20), name: "Base", years: { "2024": 30 }, dynamicYears: null, status: 1 }],
    });
    const profit = makeNode({
      id: uuid(30),
      name: "Profit",
      type: "VARIABLE",
      formula: [uuid(10), "-", uuid(20)], // Revenue - Cost
    });
    const map = buildNodeMap([revenue, cost, profit]);

    const result = resolveFormulaValue([uuid(30)], "Base", "2024", map, PROJECT);
    expect(result).toBe(70); // 100 - 30
  });
});

describe("computeCalculatedValues", () => {
  it("computes values across all sceneries and years", () => {
    const revenue = makeNode({
      id: uuid(10),
      type: "CONSTANT",
      sceneries: [{ id: uuid(100), nodeId: uuid(10), name: "Base", years: { "2024": 100, "2025": 110, "2026": 120 }, dynamicYears: null, status: 1 }],
    });
    const cost = makeNode({
      id: uuid(20),
      type: "CONSTANT",
      sceneries: [{ id: uuid(101), nodeId: uuid(20), name: "Base", years: { "2024": 40, "2025": 45, "2026": 50 }, dynamicYears: null, status: 1 }],
    });
    const profit = makeNode({
      id: uuid(30),
      type: "VARIABLE",
      formula: [uuid(10), "-", uuid(20)],
    });
    const map = buildNodeMap([revenue, cost, profit]);

    const results = computeCalculatedValues(profit, PROJECT, map);
    expect(results).toHaveLength(1); // 1 scenery
    expect(results[0].name).toBe("Base");
    expect(results[0].years["2024"]).toBe(60);
    expect(results[0].years["2025"]).toBe(65);
    expect(results[0].years["2026"]).toBe(70);
  });

  it("returns empty for CONSTANT nodes", () => {
    const node = makeNode({ id: uuid(1), type: "CONSTANT" });
    const map = buildNodeMap([node]);
    const results = computeCalculatedValues(node, PROJECT, map);
    expect(results).toHaveLength(0);
  });

  it("returns empty for VARIABLE nodes without formula", () => {
    const node = makeNode({ id: uuid(1), type: "VARIABLE", formula: null });
    const map = buildNodeMap([node]);
    const results = computeCalculatedValues(node, PROJECT, map);
    expect(results).toHaveLength(0);
  });
});

describe("resolveDynamicYears", () => {
  it("returns base years when no dynamic years", () => {
    const years = { "2024": 100, "2025": 200, "2026": 300 };
    const node = makeNode({ id: uuid(1) });
    const result = resolveDynamicYears(years, null, node, PROJECT);
    expect(result).toEqual(years);
  });

  it("returns base years when dynamic years is empty", () => {
    const years = { "2024": 100 };
    const node = makeNode({ id: uuid(1) });
    const result = resolveDynamicYears(years, [], node, PROJECT);
    expect(result).toEqual(years);
  });
});

describe("resolveFormulaDisplay", () => {
  it("replaces node IDs with names", () => {
    const nodes = [
      makeNode({ id: uuid(10), name: "Revenue" }),
      makeNode({ id: uuid(20), name: "Cost" }),
    ];
    const map = buildNodeMap(nodes);
    const display = resolveFormulaDisplay([uuid(10), "-", uuid(20)], map);
    expect(display).toBe("Revenue - Cost");
  });

  it("handles missing nodes", () => {
    const map = buildNodeMap([]);
    const display = resolveFormulaDisplay([uuid(99), "+", uuid(100)], map);
    expect(display).toContain("[Node ");
  });

  it("returns empty string for null formula", () => {
    const map = buildNodeMap([]);
    expect(resolveFormulaDisplay(null, map)).toBe("");
    expect(resolveFormulaDisplay([], map)).toBe("");
  });
});
