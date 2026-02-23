import type { PrismaClient, User } from "@ztris/db";

export type Context = {
  prisma: PrismaClient;
  user: User | null;
};

export type AuthedContext = Context & {
  user: User;
};
