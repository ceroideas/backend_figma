import { z } from 'zod';
import type { ChartResolver } from '@core/types';

const inputSchema = z.object({
  Quarter: z.string().describe('Time period label (e.g. Q1\'25, 2025, Jan 2025)'),
  Actual: z.number().optional().describe('Historical value (omit for forecast rows)'),
  Forecast: z.number().optional().describe('Projected value (omit for history rows)'),
});

export const resolver: ChartResolver = {
  inputSchema,
  inference: 'Auto-computes 3 confidence bands (68%, 90%, 95%) widening over the forecast horizon. Detects history/forecast boundary automatically.',
  exampleRows: [
    { Quarter: "Q3'24", Actual: 63400 },
    { Quarter: "Q4'24", Actual: 72000 },
    { Quarter: "Q1'25", Forecast: 75000 },
    { Quarter: "Q2'25", Forecast: 82000 },
  ],
};
