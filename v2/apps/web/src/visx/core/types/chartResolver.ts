import { z } from 'zod';

export interface ChartResolver {
  inputSchema: z.ZodObject<any>;
  inference: string;
  exampleRows: Array<Record<string, string | number | boolean | undefined>>;
}
