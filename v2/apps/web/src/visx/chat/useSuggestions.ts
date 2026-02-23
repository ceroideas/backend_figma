import { useMemo } from 'react';
import type { UIMessage } from 'ai';

/**
 * Extracts follow-up suggestions from the most recent assistant message's tool parts.
 * The AI calls the `suggest_followups` tool with a `suggestions` array.
 * In AI SDK v6, tool parts have type `tool-${toolName}`.
 */
export function useSuggestions(messages: UIMessage[]): { suggestions: string[] } {
  const suggestions = useMemo(() => {
    // Walk messages from the end to find the latest suggest_followups tool result
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      if (msg.role !== 'assistant') continue;

      const parts = msg.parts;
      if (!parts) continue;

      for (const part of parts) {
        if (
          part.type === 'tool-suggest_followups' &&
          (part as any).state === 'output-available'
        ) {
          const input = (part as any).input as { suggestions?: string[] };
          if (input?.suggestions && Array.isArray(input.suggestions)) {
            return input.suggestions;
          }
        }
      }
    }
    return [];
  }, [messages]);

  return { suggestions };
}
