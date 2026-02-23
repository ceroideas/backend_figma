import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { router, adminProcedure } from "../trpc";

/**
 */
function formatDate(d: Date): string {
  return (
    d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }) +
    " - " +
    d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    })
  );
}

/**
 */
function diffForHumans(d: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);
  const diffWeeks = Math.floor(diffDays / 7);
  const diffMonths = Math.floor(diffDays / 30);
  const diffYears = Math.floor(diffDays / 365);

  if (diffYears > 0)
    return `${diffYears} year${diffYears > 1 ? "s" : ""} ago`;
  if (diffMonths > 0)
    return `${diffMonths} month${diffMonths > 1 ? "s" : ""} ago`;
  if (diffWeeks > 0)
    return `${diffWeeks} week${diffWeeks > 1 ? "s" : ""} ago`;
  if (diffDays > 0) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  if (diffHours > 0)
    return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffMin > 0)
    return `${diffMin} minute${diffMin > 1 ? "s" : ""} ago`;
  return `${diffSec} second${diffSec !== 1 ? "s" : ""} ago`;
}

// Whitelist of public Prisma tables for safe DB exploration
const ALLOWED_TABLES = [
  "users",
  "user_logins",
  "projects",
  "nodes",
  "sceneries",
  "simulations",
  "password_reset_tokens",
] as const;

export const adminRouter = router({
  /**
   * List all public tables with row counts.
   */
  listTables: adminProcedure.query(async ({ ctx }) => {
    const result = await ctx.prisma.$queryRaw<
      { tablename: string; rowcount: bigint }[]
    >`
      SELECT t.tablename, s.n_live_tup AS rowcount
      FROM pg_tables t
      LEFT JOIN pg_stat_user_tables s ON s.relname = t.tablename
      WHERE t.schemaname = 'public'
      ORDER BY t.tablename
    `;
    return result.map((r) => ({
      name: r.tablename,
      rowCount: Number(r.rowcount),
    }));
  }),

  /**
   * Query rows from a whitelisted table with pagination.
   */
  queryTable: adminProcedure
    .input(
      z.object({
        table: z.string(),
        limit: z.number().int().min(1).max(200).default(50),
        offset: z.number().int().min(0).default(0),
      })
    )
    .query(async ({ ctx, input }) => {
      // Validate table name against whitelist to prevent SQL injection
      if (!ALLOWED_TABLES.includes(input.table as any)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: `Table "${input.table}" is not allowed.`,
        });
      }

      // Get column info
      const columns = await ctx.prisma.$queryRaw<
        { column_name: string; data_type: string }[]
      >`
        SELECT column_name, data_type
        FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = ${input.table}
        ORDER BY ordinal_position
      `;

      // Get total count
      const countResult = await ctx.prisma.$queryRawUnsafe<
        { count: bigint }[]
      >(`SELECT COUNT(*) as count FROM "${input.table}"`);
      const totalCount = Number(countResult[0]?.count ?? 0);

      // Get rows (safe because table is whitelisted)
      const rows = await ctx.prisma.$queryRawUnsafe<Record<string, unknown>[]>(
        `SELECT * FROM "${input.table}" ORDER BY id LIMIT $1 OFFSET $2`,
        input.limit,
        input.offset
      );

      // Serialize BigInt and Date values for JSON transport
      const serializedRows = rows.map((row) => {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(row)) {
          if (typeof v === "bigint") out[k] = Number(v);
          else if (v instanceof Date) out[k] = v.toISOString();
          else out[k] = v;
        }
        return out;
      });

      return {
        columns: columns.map((c) => ({
          name: c.column_name,
          type: c.data_type,
        })),
        rows: serializedRows,
        totalCount,
      };
    }),

  /**
   */
  stats: adminProcedure.query(async ({ ctx }) => {
    const [userCount, projectCount, simulationCount] = await Promise.all([
      ctx.prisma.user.count(),
      ctx.prisma.project.count(),
      ctx.prisma.simulation.count(),
    ]);

    return { userCount, projectCount, simulationCount };
  }),

  /**
   */
  activeUsersPerDay: adminProcedure
    .input(z.object({ year: z.number().int(), month: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const startDate = new Date(input.year, input.month - 1, 1);
      const endDate = new Date(input.year, input.month, 0, 23, 59, 59);

      const logins = await ctx.prisma.userLogin.findMany({
        where: {
          loginTime: { gte: startDate, lte: endDate },
        },
        select: { loginTime: true, userId: true },
      });

      const dateMap = new Map<string, Set<number>>();
      for (const login of logins) {
        const dateStr = login.loginTime.toISOString().split("T")[0];
        if (!dateMap.has(dateStr)) dateMap.set(dateStr, new Set());
        dateMap.get(dateStr)!.add(login.userId);
      }

      const daysInMonth = new Date(input.year, input.month, 0).getDate();
      const result: Record<string, number> = {};
      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${input.year}-${String(input.month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        result[dateStr] = dateMap.get(dateStr)?.size ?? 0;
      }

      return result;
    }),

  /**
   */
  updatedProjectsPerDay: adminProcedure
    .input(z.object({ year: z.number().int(), month: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const startDate = new Date(input.year, input.month - 1, 1);
      const endDate = new Date(input.year, input.month, 0, 23, 59, 59);

      const projects = await ctx.prisma.project.findMany({
        where: {
          updatedAt: { gte: startDate, lte: endDate },
        },
        select: { updatedAt: true },
      });

      // Group by date string
      const dateMap = new Map<string, number>();
      for (const p of projects) {
        const dateStr = p.updatedAt.toISOString().split("T")[0];
        dateMap.set(dateStr, (dateMap.get(dateStr) ?? 0) + 1);
      }

      const daysInMonth = new Date(input.year, input.month, 0).getDate();
      const result: Record<string, number> = {};
      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${input.year}-${String(input.month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
        result[dateStr] = dateMap.get(dateStr) ?? 0;
      }

      return result;
    }),

  /**
   */
  listUsers: adminProcedure.query(async ({ ctx }) => {
    const users = await ctx.prisma.user.findMany({
      where: { isAdmin: false },
      orderBy: { id: "asc" },
    });

    return users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      is_admin: u.isAdmin ? 1 : 0,
      is_enabled: u.isEnabled ? 1 : 0,
      phone: u.phone,
      created_at: formatDate(u.createdAt),
      updated_at: formatDate(u.updatedAt),
      last_login_at: u.lastLoginAt
        ? diffForHumans(u.lastLoginAt)
        : "Date not available",
      role: u.isAdmin ? "Admin" : "User",
      enabled: u.isEnabled ? "Yes" : "No",
    }));
  }),

  /**
   */
  getUser: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.id },
        include: {
          projects: {
            select: { id: true, name: true, createdAt: true, updatedAt: true },
            orderBy: { updatedAt: "desc" },
          },
        },
      });
      if (!user) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      // Fetch recent logins
      const logins = await ctx.prisma.userLogin.findMany({
        where: { userId: user.id },
        orderBy: { loginTime: "desc" },
        take: 20,
        select: { id: true, loginTime: true },
      });

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        is_admin: user.isAdmin,
        is_enabled: user.isEnabled,
        phone: user.phone,
        created_at: formatDate(user.createdAt),
        updated_at: formatDate(user.updatedAt),
        last_login_at: user.lastLoginAt
          ? formatDate(user.lastLoginAt)
          : "Date not available",
        role: user.isAdmin ? "Admin" : "User",
        enabled: user.isEnabled ? "Yes" : "No",
        projects: user.projects.map((p) => ({
          id: p.id,
          name: p.name,
          updatedAt: p.updatedAt,
        })),
        logins,
      };
    }),

  /**
   */
  editUser: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: input.id },
      });
      if (!user) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        is_admin: user.isAdmin ? 1 : 0,
        is_enabled: user.isEnabled ? 1 : 0,
        created_at: formatDate(user.createdAt),
        updated_at: formatDate(user.updatedAt),
        role: user.isAdmin ? "Admin" : "User",
      };
    }),

  /**
   *     is_admin (nullable|in:0,1), is_enabled (nullable|in:0,1)
   */
  updateUser: adminProcedure
    .input(
      z.object({
        id: z.number().int(),
        name: z.string().min(1).max(255),
        email: z.string().email(),
        isAdmin: z.number().int().min(0).max(1).nullable().optional(),
        isEnabled: z.number().int().min(0).max(1).nullable().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...data } = input;

      const existing = await ctx.prisma.user.findUnique({ where: { id } });
      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "User not found." });
      }

      if (data.email !== existing.email) {
        const emailTaken = await ctx.prisma.user.findFirst({
          where: { email: data.email, id: { not: id } },
        });
        if (emailTaken) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Email already taken.",
          });
        }
      }

      return ctx.prisma.user.update({
        where: { id },
        data: {
          name: data.name,
          email: data.email,
          isAdmin:
            data.isAdmin !== undefined && data.isAdmin !== null
              ? data.isAdmin === 1
              : existing.isAdmin,
          isEnabled:
            data.isEnabled !== undefined && data.isEnabled !== null
              ? data.isEnabled === 1
              : existing.isEnabled,
        },
        select: {
          id: true,
          name: true,
          email: true,
          isAdmin: true,
          isEnabled: true,
        },
      });
    }),

  /**
   * v2: Prisma ON DELETE CASCADE handles the full cascade automatically
   */
  deleteUser: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.user.delete({ where: { id: input.id } });
      return { success: true };
    }),

  /**
   *     ->orderBy('projects.id')->get()
   */
  listProjects: adminProcedure.query(async ({ ctx }) => {
    const projects = await ctx.prisma.project.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { id: "asc" },
    });

    return projects.map((p) => ({
      ...p,
      user_name: p.user.name,
      user_email: p.user.email,
      sceneries_count: Array.isArray(p.sceneryNames)
        ? (p.sceneryNames as string[]).length
        : 0,
    }));
  }),

  /**
   */
  getProject: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findUnique({
        where: { id: input.id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              isAdmin: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const [nodesCount, constantsCount, variablesCount, simulationCount] =
        await Promise.all([
          ctx.prisma.node.count({ where: { projectId: input.id } }),
          ctx.prisma.node.count({
            where: { projectId: input.id, type: "CONSTANT" },
          }),
          ctx.prisma.node.count({
            where: { projectId: input.id, type: "VARIABLE" },
          }),
          ctx.prisma.simulation.count({ where: { projectId: input.id } }),
        ]);

      return {
        ...project,
        created_at: formatDate(project.createdAt),
        updated_at: formatDate(project.updatedAt),
        user: {
          ...project.user,
          created_at: formatDate(project.user.createdAt),
          updated_at: formatDate(project.user.updatedAt),
          role: project.user.isAdmin ? "Admin" : "User",
        },
        nodes_count: nodesCount,
        constants_count: constantsCount,
        variables_count: variablesCount,
        simulation_count: simulationCount,
      };
    }),

  /**
   */
  editProject: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findUnique({
        where: { id: input.id },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              isAdmin: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      });
      if (!project) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const owners = await ctx.prisma.user.findMany({
        select: { id: true, name: true, email: true },
      });

      return {
        project: {
          ...project,
          created_at: formatDate(project.createdAt),
          updated_at: formatDate(project.updatedAt),
        },
        user: {
          ...project.user,
          created_at: formatDate(project.user.createdAt),
          updated_at: formatDate(project.user.updatedAt),
          role: project.user.isAdmin ? "Admin" : "User",
        },
        owners,
      };
    }),

  /**
   */
  updateProject: adminProcedure
    .input(
      z.object({
        id: z.number().int(),
        userId: z.number().int(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const project = await ctx.prisma.project.findUnique({
        where: { id: input.id },
      });
      if (!project) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Project not found.",
        });
      }

      const user = await ctx.prisma.user.findUnique({
        where: { id: input.userId },
      });
      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found.",
        });
      }

      return ctx.prisma.project.update({
        where: { id: input.id },
        data: { userId: input.userId },
      });
    }),

  /**
   * v2: Prisma ON DELETE CASCADE handles the full cascade
   */
  deleteProject: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.project.delete({ where: { id: input.id } });
      return { success: true };
    }),

  /**
   *     ->orderBy('simulations.id')->get()
   */
  listSimulations: adminProcedure.query(async ({ ctx }) => {
    const simulations = await ctx.prisma.simulation.findMany({
      select: {
        id: true,
        projectId: true,
        name: true,
        steps: true,
        executionTime: true,
        csvData: true,
        createdAt: true,
        updatedAt: true,
        project: {
          select: { name: true },
        },
      },
      orderBy: { id: "asc" },
    });

    return simulations.map((s) => {
      const csvDataStr = s.csvData ? JSON.stringify(s.csvData) : "";
      const csvDataSize = csvDataStr.length / 1048576;

      // if ($simulation['execution_time'] >= 60) → "{$minutes}m {$seconds}s" else "{$et}s"
      let executionTimeFormatted = "0s";
      if (s.executionTime) {
        const et = s.executionTime;
        if (et >= 60) {
          const minutes = Math.floor(et / 60);
          const seconds = Math.floor(et % 60);
          executionTimeFormatted = `${minutes}m ${seconds}s`;
        } else {
          executionTimeFormatted = `${et}s`;
        }
      }

      return {
        id: s.id,
        project_id: s.projectId,
        name: s.name,
        steps: s.steps,
        execution_time: executionTimeFormatted,
        created_at: s.createdAt,
        updated_at: s.updatedAt,
        project_name: s.project.name,
        csvDataSize: parseFloat(csvDataSize.toFixed(2)),
      };
    });
  }),

  /**
   */
  getSimulation: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .query(async ({ ctx, input }) => {
      const simulation = await ctx.prisma.simulation.findUnique({
        where: { id: input.id },
        include: {
          project: {
            select: {
              id: true,
              name: true,
              createdAt: true,
              updatedAt: true,
            },
          },
        },
      });
      if (!simulation) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return {
        simulation: {
          ...simulation,
          created_at: formatDate(simulation.createdAt),
          updated_at: formatDate(simulation.updatedAt),
        },
        project: {
          id: simulation.project.id,
          name: simulation.project.name,
          created_at: formatDate(simulation.project.createdAt),
          updated_at: formatDate(simulation.project.updatedAt),
        },
      };
    }),

  /**
   */
  deleteSimulation: adminProcedure
    .input(z.object({ id: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      await ctx.prisma.simulation.delete({ where: { id: input.id } });
      return { success: true };
    }),
});
