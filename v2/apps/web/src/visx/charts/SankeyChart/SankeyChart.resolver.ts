import { z } from 'zod';
import type { ChartResolver } from '@core/types';

const inputSchema = z.object({
  Source: z.string().describe('Source node name'),
  Target: z.string().describe('Target node name'),
  Value: z.number().describe('Flow magnitude'),
});

export const resolver: ChartResolver = {
  inputSchema,
  inference: 'Auto-infers node column positions from flow topology (sources -> intermediaries -> targets).',
  exampleRows: [
    { Source: 'Organic Search', Target: 'Landing Page', Value: 4200 },
    { Source: 'Paid Ads', Target: 'Landing Page', Value: 3100 },
    { Source: 'Landing Page', Target: 'Sign Up', Value: 2800 },
    { Source: 'Landing Page', Target: 'Bounced', Value: 4500 },
  ],
};
