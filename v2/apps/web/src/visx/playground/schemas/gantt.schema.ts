import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const ganttSchema: ChartSchema = {
  chartType: 'gantt',
  styleControls: [
    { key: 'bar.height', label: 'Bar height', category: 'Layout', type: 'number', min: 8, max: 40, step: 1 },
    { key: 'bar.opacity', label: 'Bar opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'bar.borderRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'row.spacing', label: 'Row spacing', category: 'Layout', type: 'number', min: 16, max: 60, step: 1 },
    { key: 'milestone.size', label: 'Milestone size', category: 'Layout', type: 'number', min: 4, max: 20, step: 1 },
    { key: 'todayLine.stroke', label: 'Today line color', category: 'Colors', type: 'color' },
    { key: 'todayLine.strokeWidth', label: 'Today line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 200, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.8, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.24, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.08;

    const barVariants: Variants = {
      hidden: { scaleX: 0, transformOrigin: 'left' },
      visible: (i: number) => ({
        scaleX: 1,
        transformOrigin: 'left',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { barVariants };
  },
};
