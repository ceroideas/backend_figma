/**
 * Shared utility for extracting images from OpenRouter/Gemini API responses.
 * Handles three response formats:
 *  1. message.images array (Gemini native)
 *  2. content array with image_url parts (OpenAI-style multimodal)
 *  3. inline_data in content parts (Gemini API format)
 */
export function extractImageFromMessage(message: any): string | null {
  if (!message) return null;

  // Format 1: message.images array (Gemini native)
  if (message.images?.length) {
    const img = message.images[0];
    return img.image_url?.url ?? img.url ?? img;
  }

  // Format 2: content array with image_url parts (OpenAI-style multimodal)
  if (Array.isArray(message.content)) {
    for (const part of message.content) {
      if (part.type === "image_url" && part.image_url?.url) {
        return part.image_url.url;
      }
    }
  }

  // Format 3: inline_data in content parts (Gemini API format)
  if (Array.isArray(message.content)) {
    for (const part of message.content) {
      if (part.inline_data?.data) {
        const mime = part.inline_data.mime_type || "image/png";
        return `data:${mime};base64,${part.inline_data.data}`;
      }
    }
  }

  return null;
}
