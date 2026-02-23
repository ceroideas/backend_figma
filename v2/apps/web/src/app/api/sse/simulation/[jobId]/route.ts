import { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";
import { prisma } from "@ztris/db";

export const dynamic = "force-dynamic";

const POLL_INTERVAL_MS = 1000;
const TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params;
  const simulationId = parseInt(jobId, 10);

  // Authenticate via cookie
  const token = req.cookies.get("ztris-token")?.value;
  if (!token) {
    return new Response("Unauthorized", { status: 401 });
  }
  const session = await verifyToken(token);
  if (!session) {
    return new Response("Unauthorized", { status: 401 });
  }

  // Verify user owns this simulation's project
  if (!isNaN(simulationId)) {
    const simulation = await prisma.simulation.findUnique({
      where: { id: simulationId },
      include: { project: { select: { userId: true } } },
    });
    if (!simulation || simulation.project.userId !== session.userId) {
      return new Response("Forbidden", { status: 403 });
    }
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: Record<string, unknown>) => {
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
        );
      };

      const startTime = Date.now();

      const poll = async () => {
        // Timeout check
        if (Date.now() - startTime > TIMEOUT_MS) {
          send({ jobId, progress: 0, status: "timeout" });
          controller.close();
          return;
        }

        try {
          // Poll simulation status from DB
          const sim = await prisma.simulation.findUnique({
            where: { id: simulationId },
            select: { status: true, executionTime: true, progress: true },
          });

          if (!sim) {
            send({ jobId, progress: 0, status: "not_found" });
            controller.close();
            return;
          }

          if (sim.status === "completed") {
            send({ jobId, progress: 100, status: "completed", executionTime: sim.executionTime });
            controller.close();
            return;
          }

          if (sim.status === "failed") {
            send({ jobId, progress: 0, status: "failed" });
            controller.close();
            return;
          }

          // Still running — send real progress from DB
          send({ jobId, progress: sim.progress ?? 0, status: sim.status });
          setTimeout(poll, POLL_INTERVAL_MS);
        } catch {
          send({ jobId, progress: 0, status: "error" });
          controller.close();
        }
      };

      await poll();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
