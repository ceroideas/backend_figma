import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const cycleplotSchema: ChartSchema = {
  chartType: 'cycleplot',
  styleControls: [
    { key: 'averageBarFill', label: 'Average bar color', category: 'Colors', type: 'color' },
    { key: 'legendColor', label: 'Legend text color', category: 'Colors', type: 'color' },
    { key: 'yearLineWidth', label: 'Year line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'averageBarOpacity', label: 'Average bar opacity', category: 'Layout', type: 'number', min: 0.05, max: 0.6, step: 0.01 },
    { key: 'legendFontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.09, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.03;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const barVariants: Variants = {
      hidden: { scaleY: 0 },
      visible: (i: number) => ({
        scaleY: 1,
        transition: { delay: i * stagger, duration, ease },
      }),
    };
    const legendVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 2.0, duration, ease: 'easeOut' },
      },
    };
    return { barVariants, legendVariants };
  },
};
