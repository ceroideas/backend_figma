import { z } from 'zod';

/**
 * Converts a Zod object schema into a human-readable format string for the LLM.
 * e.g. "{ Quarter: string, Actual?: number (Historical values), Forecast?: number }"
 */
export function zodToFormat(schema: z.ZodObject<any>): string {
  const shape = schema.shape;
  const parts: string[] = [];

  for (const [key, field] of Object.entries(shape)) {
    const zodField = field as z.ZodTypeAny;
    const isOptional = zodField.isOptional();
    const inner = isOptional && zodField instanceof z.ZodOptional ? zodField._def.innerType : zodField;
    const typeName = inner instanceof z.ZodString ? 'string'
      : inner instanceof z.ZodNumber ? 'number'
      : inner instanceof z.ZodBoolean ? 'boolean'
      : 'unknown';
    const desc = zodField.description;
    const optMark = isOptional ? '?' : '';
    const descSuffix = desc ? ` (${desc})` : '';
    parts.push(`${key}${optMark}: ${typeName}${descSuffix}`);
  }

  return '{ ' + parts.join(', ') + ' }';
}
