import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const stackedbarSchema: ChartSchema = {
  chartType: 'stackedbar',
  styleControls: [
    { key: 'series.saas', label: 'SaaS series color', category: 'Colors', type: 'color' },
    { key: 'series.services', label: 'Services series color', category: 'Colors', type: 'color' },
    { key: 'series.hardware', label: 'Hardware series color', category: 'Colors', type: 'color' },
    { key: 'series.licensing', label: 'Licensing series color', category: 'Colors', type: 'color' },
    { key: 'bar.borderRadius', label: 'Corner radius', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
    { key: 'bar.gap', label: 'Bar gap', category: 'Layout', type: 'number', min: 0, max: 24, step: 1 },
    { key: 'legend.fontSize', label: 'Legend font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'legend.itemSpacing', label: 'Legend item spacing', category: 'Layout', type: 'number', min: 4, max: 40, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.05;

    const stackedBarVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { stackedBarVariants };
  },
};
