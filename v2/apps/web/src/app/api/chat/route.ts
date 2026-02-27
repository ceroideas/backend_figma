import { streamText, stepCountIs, convertToModelMessages } from "ai";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { getSession } from "@/lib/auth";
import { buildZtrisSystemPrompt } from "./ztris-prompt";
import { createZtrisTools } from "./ztris-tools";
import { prisma } from "@ztris/db";

// Visx chart tools — imported from the copied visx system
import { allTools as visxTools } from "@/visx/chat/ai/tools";
import { buildSystemPrompt as buildVisxSystemPrompt } from "@/visx/chat/ai/systemPrompt";

const openrouter = createOpenRouter({
  apiKey: process.env.OPENROUTER_API_KEY || "",
});

export async function POST(req: Request) {
  // Authenticate
  const user = await getSession();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { messages, threadId, context } = await req.json();
  const projectId = context?.projectId as string | undefined;

  // Build project context for the system prompt
  let projectContext: Parameters<typeof buildZtrisSystemPrompt>[0];
  if (projectId) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, userId: user.id },
      select: {
        id: true,
        name: true,
        yearFrom: true,
        yearTo: true,
        sceneryNames: true,
      },
    });
    if (project) {
      projectContext = {
        projectId: project.id,
        projectName: project.name,
        yearFrom: project.yearFrom,
        yearTo: project.yearTo,
        sceneryNames: project.sceneryNames as string[],
      };
    }
  }

  // Combine system prompts
  const visxPrompt = buildVisxSystemPrompt(context);
  const ztrisPrompt = buildZtrisSystemPrompt(projectContext);
  const systemPrompt = visxPrompt + "\n\n" + ztrisPrompt;

  // Create ztris tools scoped to the authenticated user
  const ztrisTools = createZtrisTools(user.id);

  // Merge all tools
  const tools = {
    ...visxTools,
    ...ztrisTools,
  };

  const modelId =
    process.env.OPENROUTER_MODEL || "anthropic/claude-sonnet-4-5-20250929";

  // convertToModelMessages is async in AI SDK v6 — must await
  const modelMessages = await convertToModelMessages(messages);

  const result = streamText({
    model: openrouter(modelId),
    system: systemPrompt,
    messages: modelMessages,
    tools,
    stopWhen: stepCountIs(30),
  });

  return result.toUIMessageStreamResponse();
}
