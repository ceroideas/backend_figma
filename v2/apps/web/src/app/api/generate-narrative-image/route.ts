import { getSession } from "@/lib/auth";
import { prisma } from "@ztris/db";
import { extractImageFromMessage } from "@/lib/extract-ai-image";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";
const IMAGE_MODEL = "google/gemini-3-pro-image-preview";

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

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId, concept, style } = await req.json();

  if (!projectId || !concept) {
    return Response.json(
      { error: "Missing projectId or concept" },
      { status: 400 }
    );
  }

  // Verify project belongs to user
  const project = await prisma.project.findFirst({
    where: { id: projectId, userId: user.id },
  });
  if (!project) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  // Build prompt: user concept + project style context
  const coverStyle = style || (project as any).coverStyle || "";
  const coverPrompt = (project as any).coverPrompt || "";
  const styleDesc =
    COVER_STYLE_PROMPTS[coverStyle] || coverStyle || COVER_STYLE_PROMPTS.minimal;

  const themeContext = coverPrompt
    ? `\nProject theme context: ${coverPrompt}`
    : "";

  const imagePrompt = `Generate an illustration for: ${concept}.${themeContext}

Style: ${styleDesc}
Aspect: 16:9 landscape (inline illustration for a document).
Rules: NO text, NO words, NO letters. Pure visual. High quality, polished.`;

  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: IMAGE_MODEL,
          messages: [{ role: "user", content: imagePrompt }],
          modalities: ["image", "text"],
        }),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error(
        "[generate-narrative-image] OpenRouter error:",
        response.status,
        errorText
      );
      return Response.json(
        { error: "Image generation failed" },
        { status: 502 }
      );
    }

    const result = await response.json();
    const message = result?.choices?.[0]?.message;
    const imageDataUrl = extractImageFromMessage(message);

    if (!imageDataUrl) {
      console.error(
        "[generate-narrative-image] No image in response:",
        JSON.stringify(result).slice(0, 500)
      );
      return Response.json({ error: "No image generated" }, { status: 502 });
    }

    // Return base64 directly — NOT saved to DB (goes inline in editor JSON)
    return Response.json({ image: imageDataUrl });
  } catch (err) {
    console.error("[generate-narrative-image] Error:", err);
    return Response.json(
      { error: "Image generation failed" },
      { status: 500 }
    );
  }
}
