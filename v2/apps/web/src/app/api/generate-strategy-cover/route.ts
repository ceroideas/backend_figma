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

  const { strategyProfileId, strategyName, projectName, prompt: userPrompt } =
    await req.json();

  if (!strategyProfileId || !strategyName) {
    return Response.json(
      { error: "Missing strategyProfileId or strategyName" },
      { status: 400 }
    );
  }

  // Verify strategy profile belongs to user's project — include project style fields
  const profile = await prisma.strategyProfile.findUnique({
    where: { id: strategyProfileId },
    include: {
      project: {
        select: {
          userId: true,
          name: true,
          coverStyle: true,
          coverPrompt: true,
        },
      },
    },
  });
  if (!profile || profile.project.userId !== user.id) {
    return Response.json({ error: "Strategy profile not found" }, { status: 404 });
  }

  const resolvedProjectName = projectName || profile.project.name;
  const projectStyle = (profile.project as Record<string, unknown>).coverStyle as string | undefined;
  const projectConcept = (profile.project as Record<string, unknown>).coverPrompt as string | undefined;
  const imagePrompt = buildPrompt(
    strategyName,
    resolvedProjectName,
    profile.description,
    userPrompt,
    projectStyle,
    projectConcept,
  );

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
      console.error("[generate-strategy-cover] OpenRouter error:", response.status, errorText);
      return Response.json({ error: "Image generation failed" }, { status: 502 });
    }

    const result = await response.json();
    const message = result?.choices?.[0]?.message;
    const imageDataUrl = extractImageFromMessage(message);

    if (!imageDataUrl) {
      console.error(
        "[generate-strategy-cover] No image in response:",
        JSON.stringify(result).slice(0, 500)
      );
      return Response.json({ error: "No image generated" }, { status: 502 });
    }

    // Save to strategy profile coverImage
    await prisma.strategyProfile.update({
      where: { id: strategyProfileId },
      data: { coverImage: imageDataUrl },
    });

    return Response.json({ image: imageDataUrl });
  } catch (err) {
    console.error("[generate-strategy-cover] Error:", err);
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

function buildPrompt(
  strategyName: string,
  projectName: string,
  description?: string | null,
  userPrompt?: string,
  projectStyle?: string,
  projectConcept?: string,
): string {
  // Resolve the visual style from the project's setting (or fall back to minimal)
  const styleText =
    COVER_STYLE_PROMPTS[projectStyle ?? ""] ||
    projectStyle ||
    COVER_STYLE_PROMPTS.minimal;

  const descPart = description
    ? ` The strategy is described as: "${description}".`
    : "";

  const conceptPart = projectConcept
    ? ` The project's visual concept is: "${projectConcept}".`
    : "";

  // When the user provides their own prompt, merge it with the project style
  if (userPrompt) {
    return `Generate a cover image for a strategic scenario called "${strategyName}" within "${projectName}".${descPart}${conceptPart}

User concept: ${userPrompt}

Style: ${styleText}
Aspect: 2:1 landscape (card thumbnail).
Rules: NO text, NO words, NO letters. Pure visual.`;
  }

  // Default auto-generated prompt
  return `Generate a visually striking cover image for a strategic scenario called "${strategyName}" within the financial model "${projectName}".${descPart}${conceptPart}

Style: ${styleText}
Composition: Abstract geometric shapes suggesting strategic direction — arrows, pathways, chess-like patterns, or branching paths. Convey deliberate decision-making and forward momentum.
Colors: Use deep teal (#0d9488) and warm amber (#f59e0b) as dual accents on a dark slate background. Premium, sophisticated feel.
Aspect: 2:1 landscape (card thumbnail).
Rules: NO text, NO words, NO letters. Pure visual. Make it feel decisive and analytical.`;
}
