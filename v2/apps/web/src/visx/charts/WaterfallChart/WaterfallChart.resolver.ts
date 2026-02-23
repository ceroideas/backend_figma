import { z } from 'zod';
import type { ChartResolver } from '@core/types';

const inputSchema = z.object({
  Label: z.string().describe('Bar label'),
  Value: z.number().describe('Incremental change (positive or negative)'),
  IsTotal: z.string().optional().describe('Mark as total bar: "yes"/"no" (auto-detected from label if missing)'),
});

export const resolver: ChartResolver = {
  inputSchema,
  inference: 'Auto-computes cumulative start/end positions. Auto-detects total rows from labels like "Total", "Opening", "Closing".',
  exampleRows: [
    { Label: 'Opening MRR', Value: 245000, IsTotal: 'yes' },
    { Label: 'New Sales', Value: 38000 },
    { Label: 'Expansion', Value: 22000 },
    { Label: 'Churn', Value: -18500 },
    { Label: 'Closing MRR', Value: 283000, IsTotal: 'yes' },
  ],
};
