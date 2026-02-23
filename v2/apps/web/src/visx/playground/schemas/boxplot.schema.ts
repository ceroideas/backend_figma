import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const boxplotSchema: ChartSchema = {
  chartType: 'boxplot',
  styleControls: [
    { key: 'box.fillOpacity', label: 'Box fill opacity', category: 'Colors', type: 'number', min: 0.05, max: 1, step: 0.05 },
    { key: 'box.strokeWidth', label: 'Box stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'whisker.strokeWidth', label: 'Whisker stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'median.strokeWidth', label: 'Median stroke width', category: 'Layout', type: 'number', min: 0.5, max: 8, step: 0.5 },
    { key: 'outlier.radius', label: 'Outlier radius', category: 'Layout', type: 'number', min: 1, max: 12, step: 0.5 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.8, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.24, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.08;

    const boxVariants: Variants = {
      hidden: { scaleY: 0, opacity: 0 },
      visible: (i: number) => ({
        scaleY: 1,
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const whiskerVariants: Variants = {
      hidden: { scaleY: 0, opacity: 0 },
      visible: (i: number) => ({
        scaleY: 1,
        opacity: 1,
        transition: {
          delay: i * stagger + 0.2,
          duration: duration * 0.83,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const outlierVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: i * stagger + 0.4,
          duration: duration * 0.67,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    return { boxVariants, whiskerVariants, outlierVariants };
  },
};
