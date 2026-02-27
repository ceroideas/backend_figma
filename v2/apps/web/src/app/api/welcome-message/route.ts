import { getSession } from "@/lib/auth";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || "";

export async function POST(req: Request) {
  const user = await getSession();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!OPENROUTER_API_KEY) {
    return Response.json({ error: "API key not configured" }, { status: 503 });
  }

  const { firstName, projectCount, scenarioCount, createdAt, timeOfDay, lastUpdateAgo } =
    await req.json();

  const prompt = `You write one-liner subtitles for a financial modeling app dashboard. The user just opened their projects page.

Context:
- Name: ${firstName || "there"}
- Time of day: ${timeOfDay || "daytime"}
- Projects: ${projectCount ?? 0}
- Scenarios: ${scenarioCount ?? 0}
- Account created: ${createdAt || "recently"}
- Last activity: ${lastUpdateAgo || "unknown"}

Write ONE short sentence (max 15 words). No emojis. Professional but warm, like a trusted advisor. Vary your style — sometimes motivational, sometimes witty, sometimes reflective. Output ONLY the sentence, nothing else.`;

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "anthropic/claude-haiku-4-5-latest",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 60,
        temperature: 0.9,
      }),
    });

    if (!response.ok) {
      console.error("[welcome-message] OpenRouter error:", response.status);
      return Response.json({ error: "Generation failed" }, { status: 502 });
    }

    const result = await response.json();
    const text = result?.choices?.[0]?.message?.content?.trim();

    if (!text) {
      return Response.json({ error: "Empty response" }, { status: 502 });
    }

    return Response.json({ message: text });
  } catch (err) {
    console.error("[welcome-message] Error:", err);
    return Response.json({ error: "Generation failed" }, { status: 500 });
  }
}
