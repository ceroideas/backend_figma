import { getSession } from "@/lib/auth";
import { prisma } from "@ztris/db";
import { extractImageFromMessage } from "@/lib/extract-ai-image";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";
const IMAGE_MODEL = "google/gemini-3-pro-image-preview";

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId, projectName, prompt: userPrompt } = await req.json();

  if (!projectId || !projectName) {
    return Response.json({ error: "Missing projectId or projectName" }, { status: 400 });
  }

  // Verify project belongs to user
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: user.id },
  });
  if (!project) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  const imagePrompt = userPrompt || buildPromptFromProject(project as Record<string, unknown>, projectName);

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: IMAGE_MODEL,
        messages: [
          {
            role: "user",
            content: imagePrompt,
          },
        ],
        modalities: ["image", "text"],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[generate-cover] OpenRouter error:", response.status, errorText);
      return Response.json({ error: "Image generation failed" }, { status: 502 });
    }

    const result = await response.json();
    const message = result?.choices?.[0]?.message;
    const imageDataUrl = extractImageFromMessage(message);

    if (!imageDataUrl) {
      console.error("[generate-cover] No image in response:", JSON.stringify(result).slice(0, 500));
      return Response.json({ error: "No image generated" }, { status: 502 });
    }

    // Save to project thumb
    await prisma.project.update({
      where: { id: projectId },
      data: { thumb: imageDataUrl },
    });

    return Response.json({ image: imageDataUrl });
  } catch (err) {
    console.error("[generate-cover] Error:", err);
    return Response.json({ error: "Image generation failed" }, { status: 500 });
  }
}

const COVER_STYLE_PROMPTS: Record<string, string> = {
  minimal:
    "Clean, minimal, modern design. Abstract geometric shapes, smooth gradients, soft depth-of-field. Premium feel like Apple or Linear.",
  neon:
    "Dark moody background with neon teal and cyan accents. Cyberpunk-inspired, glowing edges, data streams, dark glass surfaces.",
  organic:
    "Organic flowing shapes, botanical elements, watercolor washes, natural textures. Earthy tones with teal accents. Calm and sophisticated.",
  blueprint:
    "Technical blueprint aesthetic on dark blue background. Grid lines, architectural drawings, schematic diagrams, engineering precision. White and teal linework.",
  gradient:
    "Vibrant gradient mesh with teal, emerald, and sapphire blending. Smooth organic color transitions, 3D blob shapes, glassmorphism elements.",
};

function buildPromptFromProject(project: Record<string, unknown>, projectName: string): string {
  const concept = (project.coverPrompt as string) || "";
  const styleKey = (project.coverStyle as string) || "";

  if (!concept && !styleKey) {
    return buildDefaultPrompt(projectName);
  }

  const stylePrompt = COVER_STYLE_PROMPTS[styleKey] || styleKey || COVER_STYLE_PROMPTS.minimal;
  const conceptPart = concept || `A cover image for a financial modeling project called "${projectName}"`;

  return `Generate a cover image for: ${conceptPart}.\n\nStyle: ${stylePrompt}\n\nAspect: 2:1 landscape. NO text, NO words. Pure visual.`;
}

function buildDefaultPrompt(projectName: string): string {
  return `Generate a visually striking cover image for a financial modeling project called "${projectName}".

Style: Clean, minimal, modern. Think Apple or Linear design — not busy or cluttered.
Composition: Abstract geometric shapes, smooth gradients, soft depth-of-field bokeh.
Colors: Teal (#4ECDC4) as primary accent, deep slate, subtle warm highlights. Premium feel.
Aspect: 2:1 landscape (card thumbnail).
Rules: NO text, NO words, NO letters. Pure visual. Make it feel expensive and polished.`;
}
