/**
 * Output Validator — post-model stream redaction.
 *
 * Wraps the AI SDK response stream with a TransformStream that
 * redacts sensitive data patterns before they reach the client.
 *
 * The AI SDK wire format sends text as `0:`-prefixed lines.
 * We only redact text content, leaving tool calls and metadata intact.
 */

/** Patterns to redact from model output. */
const REDACTION_RULES: Array<{ pattern: RegExp; replacement: string }> = [
  // API keys: sk-..., key-... patterns (12+ chars after prefix)
  { pattern: /\b(?:sk|key|pk|ak)-[A-Za-z0-9_-]{12,}\b/g, replacement: '[REDACTED]' },

  // Connection strings: postgres://, mongodb://, mysql://, redis://
  { pattern: /\b(?:postgres|postgresql|mongodb|mysql|redis|amqp):\/\/[^\s"'`)\]}>]+/gi, replacement: '[REDACTED]' },

  // AWS-style keys (AKIA...)
  { pattern: /\bAKIA[A-Z0-9]{16}\b/g, replacement: '[REDACTED]' },

  // Env var assignments with sensitive values
  { pattern: /\b(?:OPENROUTER_API_KEY|POSTGRES_URL|S3_SECRET_ACCESS_KEY|S3_ACCESS_KEY_ID|DATABASE_URL|API_KEY|SECRET_KEY|AUTH_TOKEN)\s*=\s*\S+/gi, replacement: '[REDACTED]' },

  // Host filesystem paths that indicate system browsing
  { pattern: /(?:\/etc\/(?:passwd|shadow|hosts|ssl|nginx|apache)|\/root\/|\/home\/\w+\/\.(?:ssh|env|bashrc|profile))/g, replacement: '[REDACTED]' },

  // Generic bearer tokens
  { pattern: /\bBearer\s+[A-Za-z0-9_.-]{20,}\b/g, replacement: 'Bearer [REDACTED]' },
];

/**
 * Apply all redaction rules to a text string.
 */
export function redactText(text: string): string {
  let result = text;
  for (const rule of REDACTION_RULES) {
    result = result.replace(rule.pattern, rule.replacement);
  }
  return result;
}

/**
 * Create a TransformStream that redacts sensitive patterns from
 * the AI SDK streaming response body.
 *
 * The AI SDK wire format uses newline-delimited lines where text
 * content is prefixed with `0:`. We only redact those lines.
 */
export function createRedactionTransform(): TransformStream<Uint8Array, Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = '';

  return new TransformStream({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true });

      // Process complete lines
      const lines = buffer.split('\n');
      // Keep the last (potentially incomplete) line in the buffer
      buffer = lines.pop() || '';

      for (const line of lines) {
        const redacted = redactLine(line);
        controller.enqueue(encoder.encode(redacted + '\n'));
      }
    },

    flush(controller) {
      if (buffer) {
        const redacted = redactLine(buffer);
        controller.enqueue(encoder.encode(redacted));
      }
    },
  });
}

/**
 * Redact a single line from the AI SDK wire format.
 * Only text content lines (0: prefix) are redacted.
 */
function redactLine(line: string): string {
  // AI SDK text content format: 0:"some text here"
  if (line.startsWith('0:')) {
    return '0:' + redactText(line.slice(2));
  }

  // Tool result format: a:{...} — redact the JSON content too
  if (line.startsWith('a:') || line.startsWith('9:')) {
    return line.charAt(0) + ':' + redactText(line.slice(2));
  }

  return line;
}

/**
 * Wrap a Response with output redaction.
 * Returns a new Response with the same headers but a redacted body.
 */
export function wrapResponseWithRedaction(response: Response): Response {
  const body = response.body;
  if (!body) return response;

  const redactionStream = createRedactionTransform();
  const redactedBody = body.pipeThrough(redactionStream);

  return new Response(redactedBody, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}
