import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, protectedProcedure } from "../trpc";

const projectRoleSchema = z.enum(["BUILDER", "VALIDATOR", "VIEWER"]);

export const projectMembersRouter = router({
  /**
   * List all members of a project.
   * Only the project owner or existing members can list.
   */
  list: protectedProcedure
    .input(z.object({ projectId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.projectId },
      });
      if (!project) throw new TRPCError({ code: "NOT_FOUND" });

      // Owner or member can list
      const isMember = await ctx.prisma.projectMember.findFirst({
        where: { projectId: input.projectId, userId: ctx.user.id },
      });
      if (project.userId !== ctx.user.id && !isMember) {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const members = await ctx.prisma.projectMember.findMany({
        where: { projectId: input.projectId },
        include: { user: { select: { id: true, email: true, name: true } } },
        orderBy: { createdAt: "asc" },
      });

      return {
        ownerId: project.userId,
        members: members.map((m) => ({
          id: m.id,
          userId: m.userId,
          email: m.user.email,
          name: m.user.name,
          role: m.role,
          createdAt: m.createdAt,
        })),
      };
    }),

  /**
   * Invite a user by email.
   * Only the project owner can invite.
   */
  invite: protectedProcedure
    .input(
      z.object({
        projectId: z.string().uuid(),
        email: z.string().email(),
        role: projectRoleSchema,
      })
    )
    .mutation(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.projectId, userId: ctx.user.id },
      });
      if (!project) throw new TRPCError({ code: "NOT_FOUND" });

      const user = await ctx.prisma.user.findFirst({
        where: { email: input.email },
      });
      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "No user found with that email",
        });
      }

      if (user.id === ctx.user.id) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Cannot invite yourself",
        });
      }

      // Upsert — update role if already a member
      const member = await ctx.prisma.projectMember.upsert({
        where: {
          projectId_userId: {
            projectId: input.projectId,
            userId: user.id,
          },
        },
        update: { role: input.role },
        create: {
          projectId: input.projectId,
          userId: user.id,
          role: input.role,
        },
      });

      return { id: member.id, role: member.role };
    }),

  /**
   * Update a member's role.
   * Only the project owner can update roles.
   */
  updateRole: protectedProcedure
    .input(
      z.object({
        memberId: z.string().uuid(),
        role: projectRoleSchema,
      })
    )
    .mutation(async ({ ctx, input }) => {
      const member = await ctx.prisma.projectMember.findUnique({
        where: { id: input.memberId },
        include: { project: true },
      });
      if (!member || member.project.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return ctx.prisma.projectMember.update({
        where: { id: input.memberId },
        data: { role: input.role },
      });
    }),

  /**
   * Remove a member from a project.
   * Only the project owner can remove members.
   */
  remove: protectedProcedure
    .input(z.object({ memberId: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const member = await ctx.prisma.projectMember.findUnique({
        where: { id: input.memberId },
        include: { project: true },
      });
      if (!member || member.project.userId !== ctx.user.id) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      await ctx.prisma.projectMember.delete({
        where: { id: input.memberId },
      });

      return { success: true };
    }),

  /**
   * Get the current user's role in a project.
   * Returns "OWNER" if the user owns the project.
   */
  myRole: protectedProcedure
    .input(z.object({ projectId: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findFirst({
        where: { id: input.projectId },
      });
      if (!project) throw new TRPCError({ code: "NOT_FOUND" });

      if (project.userId === ctx.user.id) {
        return { role: "OWNER" as const };
      }

      const member = await ctx.prisma.projectMember.findFirst({
        where: { projectId: input.projectId, userId: ctx.user.id },
      });

      if (!member) {
        throw new TRPCError({ code: "FORBIDDEN", message: "Not a member of this project" });
      }

      return { role: member.role };
    }),
});
