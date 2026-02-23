import { z } from 'zod';
import type { ChartResolver } from '@core/types';

const inputSchema = z.object({
  Task: z.string().describe('Task name'),
  Start: z.string().describe('Start date (ISO or readable)'),
  End: z.string().describe('End date'),
  Phase: z.string().optional().describe('Grouping category'),
  Progress: z.number().optional().describe('Completion percentage 0-100'),
});

export const resolver: ChartResolver = {
  inputSchema,
  inference: 'Auto-computes time domain, assigns task IDs, normalizes progress values.',
  exampleRows: [
    { Task: 'Research', Start: '2025-01-01', End: '2025-01-20', Phase: 'Planning', Progress: 100 },
    { Task: 'Frontend', Start: '2025-02-15', End: '2025-04-10', Phase: 'Development', Progress: 70 },
    { Task: 'Release', Start: '2025-05-20', End: '2025-06-01', Phase: 'Launch', Progress: 30 },
  ],
};
