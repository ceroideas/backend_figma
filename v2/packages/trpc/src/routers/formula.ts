import { z } from "zod";
import { router, protectedProcedure, resolveProjectRole, READ_ROLES } from "../trpc";
import { TRPCError } from "@trpc/server";
import {
  evaluateExpression,
  evaluateBatch,
  buildNodeMap,
  computeCalculatedValues,
  resolveFormulaDisplay,
  traceFormula,
  typedNodes,
  toProjectData,
} from "@ztris/shared";

export const formulaRouter = router({
  evaluate: protectedProcedure
    .input(z.object({ expression: z.string() }))
    .mutation(({ input }) => {
      const result = evaluateExpression(input.expression);
      return { result };
    }),

  evaluateBatch: protectedProcedure
    .input(z.object({ expressions: z.array(z.string()) }))
    .mutation(({ input }) => {
      const results = evaluateBatch(input.expressions);
      return { results };
    }),

  /**
   * Calculate all computed values for a node in context of its project.
   * Loads all project nodes in one query (fixes N+1 problem).
   */
  calculateNode: protectedProcedure
    .input(z.object({ nodeId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const node = await ctx.prisma.node.findUnique({
        where: { id: input.nodeId },
        include: {
          sceneries: true,
          project: true,
        },
      });
      if (!node) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const role = await resolveProjectRole(ctx.prisma, node.projectId, ctx.user.id);
      if (!role || !READ_ROLES.has(role)) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      // Load ALL project nodes in one query
      const allNodes = await ctx.prisma.node.findMany({
        where: { projectId: node.projectId, status: 1 },
        include: { sceneries: { where: { status: 1 } } },
      });

      const nodeMap = buildNodeMap(typedNodes(allNodes));
      const project = toProjectData(node.project);

      const currentNode = nodeMap.get(input.nodeId);
      if (!currentNode) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const calculated = computeCalculatedValues(currentNode, project, nodeMap);
      const formulaDisplay = resolveFormulaDisplay(
        currentNode.formula,
        nodeMap
      );

      return { calculated, formulaDisplay };
    }),

  /**
   * Trace a formula to show how each VARIABLE value was derived.
   */
  trace: protectedProcedure
    .input(
      z.object({
        nodeId: z.string().uuid(),
        sceneryName: z.string(),
        year: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      const node = await ctx.prisma.node.findUnique({
        where: { id: input.nodeId },
        include: { project: true },
      });
      if (!node) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const role = await resolveProjectRole(ctx.prisma, node.projectId, ctx.user.id);
      if (!role || !READ_ROLES.has(role)) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const allNodes = await ctx.prisma.node.findMany({
        where: { projectId: node.projectId, status: 1 },
        include: { sceneries: { where: { status: 1 } } },
      });

      const nodeMap = new Map(
        allNodes.map((n) => [
          n.id,
          {
            id: n.id,
            name: n.name,
            type: n.type,
            formula: n.formula,
            distributionShape: n.distributionShape,
            sceneries: n.sceneries.map((s) => ({
              name: s.name,
              years: s.years,
            })),
          },
        ])
      );

      const formula = node.formula as string[] | null;
      if (!formula || formula.length === 0) {
        return {
          rootNodeId: node.id,
          rootNodeName: node.name,
          finalValue: 0,
          expression: "",
          tree: [],
          depth: 0,
        };
      }

      const trace = traceFormula(
        formula,
        input.sceneryName,
        input.year,
        nodeMap
      );

      return {
        ...trace,
        rootNodeId: node.id,
        rootNodeName: node.name,
      };
    }),
});
