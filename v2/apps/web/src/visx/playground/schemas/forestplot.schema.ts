import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const forestplotSchema: ChartSchema = {
  chartType: 'forestplot',
  styleControls: [
    { key: 'ciLineWidth', label: 'CI line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'squareMinSize', label: 'Square min size', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'squareMaxSize', label: 'Square max size', category: 'Layout', type: 'number', min: 8, max: 32, step: 1 },
    { key: 'diamondStrokeWidth', label: 'Diamond stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'nullLineWidth', label: 'Null line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'labelFontSize', label: 'Label font size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 200, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.24, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.08;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const ciLineVariants: Variants = {
      hidden: { scaleX: 0 },
      visible: (i: number) => ({
        scaleX: 1,
        transition: { delay: i * stagger, duration, ease },
      }),
    };

    const squareVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger + 0.3, duration, ease: 'easeOut' },
      }),
    };

    const diamondVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: {
        scale: 1,
        opacity: 1,
        transition: { delay: 1.0, duration, ease: 'easeOut' },
      },
    };

    const nullLineVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 0.2, duration, ease: 'easeOut' },
      },
    };

    return { ciLineVariants, squareVariants, diamondVariants, nullLineVariants };
  },
};
