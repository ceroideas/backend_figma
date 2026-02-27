import { describe, it, expect } from "vitest";
import {
  loginSchema,
  registerSchema,
  createNodeSchema,
  updateScenerySchema,
} from "../schemas";

describe("loginSchema", () => {
  it("accepts valid login input", () => {
    const result = loginSchema.safeParse({ email: "test@example.com", password: "secret" });
    expect(result.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const result = loginSchema.safeParse({ email: "not-an-email", password: "secret" });
    expect(result.success).toBe(false);
  });

  it("rejects missing password", () => {
    const result = loginSchema.safeParse({ email: "test@example.com" });
    expect(result.success).toBe(false);
  });

  it("rejects empty object", () => {
    const result = loginSchema.safeParse({});
    expect(result.success).toBe(false);
  });
});

describe("registerSchema", () => {
  it("accepts valid registration", () => {
    const result = registerSchema.safeParse({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
    });
    expect(result.success).toBe(true);
  });

  it("accepts registration with optional phone", () => {
    const result = registerSchema.safeParse({
      name: "Test User",
      email: "test@example.com",
      password: "password123",
      phone: "+1234567890",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short password", () => {
    const result = registerSchema.safeParse({
      name: "Test",
      email: "test@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty name", () => {
    const result = registerSchema.safeParse({
      name: "",
      email: "test@example.com",
      password: "password123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = registerSchema.safeParse({
      name: "Test",
      email: "invalid",
      password: "password123",
    });
    expect(result.success).toBe(false);
  });
});

describe("dynamicYears in updateScenerySchema", () => {
  it("accepts null dynamicYears", () => {
    const result = updateScenerySchema.safeParse({
      id: "a1b2c3d4-0000-4000-8000-000000000001",
      dynamicYears: null,
    });
    expect(result.success).toBe(true);
  });

  it("accepts dynamicYears with formula parts", () => {
    const result = updateScenerySchema.safeParse({
      id: "a1b2c3d4-0000-4000-8000-000000000001",
      dynamicYears: [
        {
          year: 2025,
          formula: [
            {
              formula: [1, "+", 2],
              showFormula: [
                { name: "Revenue", operator: false, id: 1 },
                { name: "+", operator: true, id: "+" },
                { name: "Cost", operator: false, id: 2 },
              ],
            },
          ],
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("accepts dynamicYears with empty formula array", () => {
    const result = updateScenerySchema.safeParse({
      id: "a1b2c3d4-0000-4000-8000-000000000001",
      dynamicYears: [{ year: 2025, formula: [] }],
    });
    expect(result.success).toBe(true);
  });

  it("rejects dynamicYears when id is missing", () => {
    // updateScenerySchema requires id
    const result = updateScenerySchema.safeParse({
      dynamicYears: null,
    });
    expect(result.success).toBe(false);
  });
});

describe("createNodeSchema thumb validation", () => {
  it("accepts valid CONSTANT node", () => {
    const result = createNodeSchema.safeParse({
      projectId: "a1b2c3d4-0000-4000-8000-000000000001",
      tier: 0,
      name: "Revenue",
      type: "CONSTANT",
    });
    expect(result.success).toBe(true);
  });

  it("accepts VARIABLE node with formula", () => {
    const result = createNodeSchema.safeParse({
      projectId: "a1b2c3d4-0000-4000-8000-000000000001",
      tier: 0,
      name: "Profit",
      type: "VARIABLE",
      formula: ["a1b2c3d4-0000-4000-8000-00000000000a", "-", "a1b2c3d4-0000-4000-8000-000000000014"],
    });
    expect(result.success).toBe(true);
  });

  it("rejects node without name", () => {
    const result = createNodeSchema.safeParse({
      projectId: "a1b2c3d4-0000-4000-8000-000000000001",
      tier: 0,
      name: "",
      type: "CONSTANT",
    });
    expect(result.success).toBe(false);
  });
});
