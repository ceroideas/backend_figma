import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const adoptioncurveSchema: ChartSchema = {
  chartType: 'adoptioncurve',
  styleControls: [
    { key: 'fillOpacity', label: 'Fill opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'boundaryStrokeWidth', label: 'Boundary stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'labelFontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'percentageFontSize', label: 'Percentage font size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2.7, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 1.05, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.9;
    const stagger = (params.stagger as number) ?? 0.35;

    const clipVariants: Variants = {
      hidden: { width: 0 },
      visible: (i: number) => ({
        width: '100%',
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger + 0.6,
          duration,
          ease: 'easeOut',
        },
      }),
    };

    const boundaryVariants: Variants = {
      hidden: { opacity: 0, pathLength: 0 },
      visible: (i: number) => ({
        opacity: 1,
        pathLength: 1,
        transition: {
          delay: i * stagger + 0.3,
          duration,
          ease: 'easeOut',
        },
      }),
    };

    return { clipVariants, labelVariants, boundaryVariants };
  },
};
