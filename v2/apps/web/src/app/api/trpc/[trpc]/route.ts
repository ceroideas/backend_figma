import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter, type Context } from "@ztris/trpc";
import { prisma } from "@ztris/db";
import { getSession } from "@/lib/auth";

const handler = (req: Request) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: async (): Promise<Context> => {
      const user = await getSession();
      return { prisma, user };
    },
  });

export { handler as GET, handler as POST };
