import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const violinSchema: ChartSchema = {
  chartType: 'violin',
  styleControls: [
    { key: 'median.stroke', label: 'Median line color', category: 'Colors', type: 'color' },
    { key: 'quartile.fill', label: 'Quartile dot color', category: 'Colors', type: 'color' },
    { key: 'violin.fillOpacity', label: 'Fill opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'violin.strokeWidth', label: 'Stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'median.strokeWidth', label: 'Median stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'quartile.radius', label: 'Quartile dot radius', category: 'Layout', type: 'number', min: 1, max: 8, step: 0.5 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.8;
    const stagger = (params.stagger as number) ?? 0.12;

    const violinVariants: Variants = {
      hidden: { scaleX: 0, opacity: 0 },
      visible: (i: number) => ({
        scaleX: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { violinVariants };
  },
};
