import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const calendarSchema: ChartSchema = {
  chartType: 'calendar',
  styleControls: [
    { key: 'monthLabel.fill', label: 'Month label color', category: 'Colors', type: 'color' },
    { key: 'dayLabel.fill', label: 'Day label color', category: 'Colors', type: 'color' },
    { key: 'legend.textColor', label: 'Legend text color', category: 'Colors', type: 'color' },
    { key: 'cellGap', label: 'Cell gap', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'cellRadius', label: 'Cell corner radius', category: 'Layout', type: 'number', min: 0, max: 6, step: 1 },
    { key: 'monthLabel.fontSize', label: 'Month label font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'dayLabel.fontSize', label: 'Day label font size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 0.6, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.015, step: 0.001 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.2;
    const stagger = (params.stagger as number) ?? 0.005;
    const cellVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };
    return { cellVariants };
  },
};
