import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const fiveforcesSchema: ChartSchema = {
  chartType: 'fiveforces',
  styleControls: [
    { key: 'fillOpacity', label: 'Fill opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'strokeWidth', label: 'Stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'ring.strokeOpacity', label: 'Ring stroke opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'axisLine.strokeOpacity', label: 'Axis line opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'axisLabel.fontSize', label: 'Axis label size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'scoreLabel.fontSize', label: 'Score label size', category: 'Typography', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'centerLabel.fontSize', label: 'Center label size', category: 'Typography', type: 'number', min: 7, max: 14, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3.6, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.2;
    const stagger = (params.stagger as number) ?? 0.1;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const pathVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: { duration, ease },
          opacity: { duration, ease: 'easeOut' },
        },
      },
    };

    const fillVariants: Variants = {
      hidden: { opacity: 0, scale: 0.3 },
      visible: {
        opacity: 1,
        scale: 1,
        transition: { delay: 0.6, duration, ease },
      },
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.8 + i * 0.1, duration, ease },
      }),
    };

    return { pathVariants, fillVariants, dotVariants };
  },
};
