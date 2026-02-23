import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const pieSchema: ChartSchema = {
  chartType: 'pie',
  styleControls: [
    { key: 'pie.padAngle', label: 'Slice pad angle', category: 'Layout', type: 'number', min: 0, max: 0.1, step: 0.005 },
    { key: 'pie.cornerRadius', label: 'Slice corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'legend.itemSpacing', label: 'Legend item spacing', category: 'Layout', type: 'number', min: 4, max: 32, step: 2 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 20, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.08;
    const pieSliceVariants: Variants = {
      hidden: { opacity: 0, scale: 0.8 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { pieSliceVariants };
  },
};
