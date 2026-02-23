import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const sunburstSchema: ChartSchema = {
  chartType: 'sunburst',
  styleControls: [
    { key: 'departmentColors.Engineering', label: 'Engineering color', category: 'Colors', type: 'color' },
    { key: 'departmentColors.Product', label: 'Product color', category: 'Colors', type: 'color' },
    { key: 'departmentColors.Sales', label: 'Sales color', category: 'Colors', type: 'color' },
    { key: 'departmentColors.Operations', label: 'Operations color', category: 'Colors', type: 'color' },
    { key: 'arcStroke', label: 'Arc stroke color', category: 'Colors', type: 'color' },
    { key: 'centerText.fill', label: 'Center text color', category: 'Colors', type: 'color' },
    { key: 'arcStrokeWidth', label: 'Arc stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'centerText.fontSize', label: 'Center text size', category: 'Layout', type: 'number', min: 8, max: 32, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.15;

    const ringVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (depth: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: depth * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const centerTextVariants: Variants = {
      hidden: { opacity: 0, scale: 0.8 },
      visible: {
        opacity: 1,
        scale: 1,
        transition: {
          delay: 0.8,
          duration: duration * 0.83,
          ease: [0.25, 0.1, 0.25, 1],
        },
      },
    };

    return { ringVariants, centerTextVariants };
  },
};
