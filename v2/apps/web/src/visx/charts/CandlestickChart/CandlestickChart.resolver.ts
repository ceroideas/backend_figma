import { z } from 'zod';
import type { ChartResolver } from '@core/types';

const inputSchema = z.object({
  Date: z.string().describe('Trading date'),
  Open: z.number().describe('Opening price'),
  High: z.number().describe('Highest price'),
  Low: z.number().describe('Lowest price'),
  Close: z.number().describe('Closing price'),
  Volume: z.number().optional().describe('Trading volume'),
});

export const resolver: ChartResolver = {
  inputSchema,
  inference: 'Auto-computes price domain and volume scaling.',
  exampleRows: [
    { Date: '2025-01-02', Open: 152.3, High: 156.8, Low: 151.5, Close: 155.2, Volume: 28500000 },
    { Date: '2025-01-03', Open: 155.5, High: 158.9, Low: 154.2, Close: 157.4, Volume: 32100000 },
  ],
};
