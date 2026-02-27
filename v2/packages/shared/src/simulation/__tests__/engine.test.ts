import { describe, it, expect } from "vitest";
import { runSimulation, computePercentiles } from "../engine";
import type { NodeWithSceneries, ProjectData } from "../../formula/types";

// Stable test UUIDs for deterministic tests
const UUID_1 = "00000000-0000-0000-0000-000000000001";
const UUID_10 = "00000000-0000-0000-0000-000000000010";
const UUID_11 = "00000000-0000-0000-0000-000000000011";
const UUID_20 = "00000000-0000-0000-0000-000000000020";

function makeNode(overrides: Partial<NodeWithSceneries> & { id: string }): NodeWithSceneries {
  return {
    projectId: "project-1",
    parentNodeId: null,
    tier: 1,
    name: `Node ${overrides.id}`,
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
  id: "project-1",
  yearFrom: 2024,
  yearTo: 2026,
  sceneryNames: ["Base"],
  defaultYear: 2024,
  defaultGrowthPercentage: null,
};

describe("computePercentiles", () => {
  it("computes percentiles from sorted samples", () => {
    const samples = Array.from({ length: 101 }, (_, i) => i);
    const result = computePercentiles(samples);
    expect(result["0"]).toBe(0);
    expect(result["50"]).toBe(50);
    expect(result["100"]).toBe(100);
  });

  it("returns empty object for empty samples", () => {
    expect(computePercentiles([])).toEqual({});
  });

  it("handles single sample", () => {
    const result = computePercentiles([42]);
    expect(result["0"]).toBe(42);
    expect(result["50"]).toBe(42);
    expect(result["100"]).toBe(42);
  });

  it("computes accurate percentiles for large sample", () => {
    // 1000 evenly spaced values 0-999
    const samples = Array.from({ length: 1000 }, (_, i) => i);
    const result = computePercentiles(samples);
    // P10 should be near 100, P90 near 900
    expect(result["10"]).toBeGreaterThanOrEqual(90);
    expect(result["10"]).toBeLessThanOrEqual(110);
    expect(result["90"]).toBeGreaterThanOrEqual(890);
    expect(result["90"]).toBeLessThanOrEqual(910);
  });
});

describe("runSimulation", () => {
  it("returns empty results when no tier-0 node exists", () => {
    const nodes = [makeNode({ id: UUID_1, tier: 1 })];
    const result = runSimulation(
      { projectId: "project-1", steps: 10, activeNodeIds: [], sceneryName: "Base", year: "2024" },
      nodes,
      PROJECT
    );
    expect(result.samples).toHaveLength(0);
    expect(result.executionTime).toBe(0);
  });

  it("runs simulation with constant (non-active) nodes", () => {
    // tier-0 node with formula referencing two CONSTANT children
    const childA = makeNode({ id: UUID_10, tier: 1, name: "Revenue", unit: "100" });
    const childB = makeNode({ id: UUID_20, tier: 1, name: "Cost", unit: "40" });
    const root = makeNode({
      id: UUID_1,
      tier: 0,
      name: "Profit",
      type: "VARIABLE",
      formula: [UUID_10, "-", UUID_20],
    });

    const result = runSimulation(
      { projectId: "project-1", steps: 5, activeNodeIds: [], sceneryName: "Base", year: "2024" },
      [root, childA, childB],
      PROJECT
    );

    // All 5 iterations should produce 100 - 40 = 60
    expect(result.samples).toHaveLength(5);
    for (const s of result.samples) {
      expect(s).toBe(60);
    }
    expect(result.csvData).toHaveLength(5);
    expect(result.executionTime).toBeGreaterThanOrEqual(0);
  });

  it("runs simulation with distribution sampling (active nodes)", () => {
    const child = makeNode({
      id: UUID_10,
      tier: 1,
      name: "Revenue",
      unit: "100",
      distributionShape: [{ name: "Uniform", min: 80, max: 120 }],
    });
    const root = makeNode({
      id: UUID_1,
      tier: 0,
      name: "Total",
      type: "VARIABLE",
      formula: [UUID_10],
    });

    const result = runSimulation(
      { projectId: "project-1", steps: 100, activeNodeIds: [UUID_10], sceneryName: "Base", year: "2024" },
      [root, child],
      PROJECT
    );

    expect(result.samples).toHaveLength(100);
    // All samples should be within Uniform(80, 120) range
    for (const s of result.samples) {
      expect(s).toBeGreaterThanOrEqual(80);
      expect(s).toBeLessThanOrEqual(120);
    }
  });

  it("calls onProgress callback", () => {
    const child = makeNode({ id: UUID_10, tier: 1, unit: "50" });
    const root = makeNode({ id: UUID_1, tier: 0, type: "VARIABLE", formula: [UUID_10] });

    const progressCalls: [number, number][] = [];
    runSimulation(
      { projectId: "project-1", steps: 300, activeNodeIds: [], sceneryName: "Base", year: "2024" },
      [root, child],
      PROJECT,
      (current, total) => progressCalls.push([current, total])
    );

    // Progress is called every 100 iterations
    expect(progressCalls.length).toBe(3);
    expect(progressCalls[0]).toEqual([100, 300]);
    expect(progressCalls[1]).toEqual([200, 300]);
    expect(progressCalls[2]).toEqual([300, 300]);
  });

  it("handles zero steps", () => {
    const root = makeNode({ id: UUID_1, tier: 0, type: "VARIABLE", formula: [UUID_10] });
    const child = makeNode({ id: UUID_10, tier: 1, unit: "5" });

    const result = runSimulation(
      { projectId: "project-1", steps: 0, activeNodeIds: [], sceneryName: "Base", year: "2024" },
      [root, child],
      PROJECT
    );

    expect(result.samples).toHaveLength(0);
    expect(result.csvData).toHaveLength(0);
  });

  it("resolves 2-level VARIABLE recursion", () => {
    // Cost = 20, Revenue = 50
    // SubTotal (VARIABLE) = Revenue - Cost = 30
    // Total (tier-0 VARIABLE) = SubTotal = 30
    const cost = makeNode({ id: UUID_10, tier: 2, name: "Cost", unit: "20" });
    const revenue = makeNode({ id: UUID_11, tier: 2, name: "Revenue", unit: "50" });
    const subTotal = makeNode({
      id: UUID_20,
      tier: 1,
      name: "SubTotal",
      type: "VARIABLE",
      formula: [UUID_11, "-", UUID_10],
    });
    const total = makeNode({
      id: UUID_1,
      tier: 0,
      name: "Total",
      type: "VARIABLE",
      formula: [UUID_20],
    });

    const result = runSimulation(
      { projectId: "project-1", steps: 3, activeNodeIds: [], sceneryName: "Base", year: "2024" },
      [total, subTotal, cost, revenue],
      PROJECT
    );

    expect(result.samples).toHaveLength(3);
    for (const s of result.samples) {
      expect(s).toBe(30);
    }
  });
});
