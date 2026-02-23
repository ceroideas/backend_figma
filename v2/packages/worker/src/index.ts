import { Worker } from "bullmq";
import IORedis from "ioredis";
import { createLogger } from "@ztris/shared";
import { processSimulation } from "./processors/simulation.processor";

const log = createLogger("worker");

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

log.info("Starting Ztris worker...");

const worker = new Worker(
  "simulation",
  async (job) => {
    log.info(`Processing job ${job.id}: ${job.name}`);
    return processSimulation(job);
  },
  {
    connection,
    concurrency: 2,
  }
);

worker.on("completed", (job) => {
  log.info(`Job ${job.id} completed`);
});

worker.on("failed", (job, err) => {
  log.error(`Job ${job?.id} failed`, err);
});

worker.on("error", (err) => {
  log.error("Worker error", err);
});

// Graceful shutdown
process.on("SIGTERM", async () => {
  log.info("Shutting down worker...");
  await worker.close();
  await connection.quit();
  process.exit(0);
});

process.on("SIGINT", async () => {
  log.info("Shutting down worker...");
  await worker.close();
  await connection.quit();
  process.exit(0);
});
