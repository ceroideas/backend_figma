import { router } from "./trpc";
import { authRouter } from "./routers/auth";
import { projectRouter } from "./routers/project";
import { nodeRouter } from "./routers/node";
import { sceneryRouter } from "./routers/scenery";
import { formulaRouter } from "./routers/formula";
import { simulationRouter } from "./routers/simulation";
import { adminRouter } from "./routers/admin";
import { subsystemRouter } from "./routers/group";
import { strategyRouter } from "./routers/strategy";
import { changelogRouter } from "./routers/changelog";
import { projectMembersRouter } from "./routers/project-members";

export const appRouter = router({
  auth: authRouter,
  project: projectRouter,
  node: nodeRouter,
  scenery: sceneryRouter,
  formula: formulaRouter,
  simulation: simulationRouter,
  admin: adminRouter,
  subsystem: subsystemRouter,
  strategy: strategyRouter,
  changelog: changelogRouter,
  projectMembers: projectMembersRouter,
});

export type AppRouter = typeof appRouter;

export { createCallerFactory } from "./trpc";
export type { Context } from "./context";
