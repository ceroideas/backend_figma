import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const horizonSchema: ChartSchema = {
  chartType: 'horizon',
  styleControls: [
    { key: 'baselineStroke', label: 'Baseline color', category: 'Colors', type: 'color' },
    { key: 'rowGap', label: 'Row gap', category: 'Layout', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'labelColor', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'labelFontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3.6, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.45, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.2;
    const stagger = (params.stagger as number) ?? 0.15;

    const bandVariants: Variants = {
      hidden: { width: 0 },
      visible: (seriesIndex: number) => ({
        width: '100%',
        transition: {
          delay: seriesIndex * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    return { bandVariants };
  },
};
