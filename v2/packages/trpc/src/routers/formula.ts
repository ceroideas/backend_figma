import { z } from "zod";
import { router, protectedProcedure } from "../trpc";
import { TRPCError } from "@trpc/server";
import {
  evaluateExpression,
  evaluateBatch,
  buildNodeMap,
  computeCalculatedValues,
  resolveFormulaDisplay,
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
    .input(z.object({ nodeId: z.number().int() }))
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
});
