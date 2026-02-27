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

  const signal = req.signal;
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: Record<string, unknown>) => {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
          );
        } catch {
          // Controller already closed
        }
      };

      const startTime = Date.now();
      let pollTimer: ReturnType<typeof setTimeout> | null = null;

      // Clean up on client disconnect
      const onAbort = () => {
        if (pollTimer) clearTimeout(pollTimer);
        try {
          controller.close();
        } catch {
          // Already closed
        }
      };
      signal.addEventListener("abort", onAbort);

      const poll = async () => {
        // Stop if client disconnected
        if (signal.aborted) return;

        // Timeout check
        if (Date.now() - startTime > TIMEOUT_MS) {
          send({ jobId, progress: 0, status: "timeout" });
          try { controller.close(); } catch { /* already closed */ }
          return;
        }

        try {
          // Poll simulation status from DB
          const sim = await prisma.simulation.findUnique({
            where: { id: simulationId },
            select: { status: true, executionTime: true, progress: true },
          });

          if (signal.aborted) return;

          if (!sim) {
            send({ jobId, progress: 0, status: "not_found" });
            try { controller.close(); } catch { /* already closed */ }
            return;
          }

          if (sim.status === "completed") {
            send({ jobId, progress: 100, status: "completed", executionTime: sim.executionTime });
            try { controller.close(); } catch { /* already closed */ }
            return;
          }

          if (sim.status === "failed") {
            send({ jobId, progress: 0, status: "failed" });
            try { controller.close(); } catch { /* already closed */ }
            return;
          }

          // Still running — send real progress from DB
          send({ jobId, progress: sim.progress ?? 0, status: sim.status });
          if (!signal.aborted) {
            pollTimer = setTimeout(poll, POLL_INTERVAL_MS);
          }
        } catch {
          send({ jobId, progress: 0, status: "error" });
          try { controller.close(); } catch { /* already closed */ }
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
