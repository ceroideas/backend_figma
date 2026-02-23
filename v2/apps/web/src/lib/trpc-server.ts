import { createCallerFactory, type Context } from "@ztris/trpc";
import { appRouter } from "@ztris/trpc";
import { prisma } from "@ztris/db";
import { getSession } from "./auth";

const createCaller = createCallerFactory(appRouter);

export async function createServerCaller() {
  const user = await getSession();

  const ctx: Context = {
    prisma,
    user,
  };

  return createCaller(ctx);
}
