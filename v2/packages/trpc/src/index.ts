import { router } from "./trpc";
import { authRouter } from "./routers/auth";
import { projectRouter } from "./routers/project";
import { nodeRouter } from "./routers/node";
import { sceneryRouter } from "./routers/scenery";
import { formulaRouter } from "./routers/formula";
import { simulationRouter } from "./routers/simulation";
import { adminRouter } from "./routers/admin";

export const appRouter = router({
  auth: authRouter,
  project: projectRouter,
  node: nodeRouter,
  scenery: sceneryRouter,
  formula: formulaRouter,
  simulation: simulationRouter,
  admin: adminRouter,
});

export type AppRouter = typeof appRouter;

export { createCallerFactory } from "./trpc";
export type { Context } from "./context";
