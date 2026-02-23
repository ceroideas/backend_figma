import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const vennSchema: ChartSchema = {
  chartType: 'venn',
  styleControls: [
    { key: 'setLabel.fill', label: 'Set label color', category: 'Colors', type: 'color' },
    { key: 'countLabel.fill', label: 'Count label color', category: 'Colors', type: 'color' },
    { key: 'circleFillOpacity', label: 'Circle fill opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'circleStrokeWidth', label: 'Circle stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'circleStrokeOpacity', label: 'Circle stroke opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'setLabel.fontSize', label: 'Set label font size', category: 'Layout', type: 'number', min: 8, max: 24, step: 1 },
    { key: 'countLabel.fontSize', label: 'Count label font size', category: 'Layout', type: 'number', min: 8, max: 20, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.2;

    const circleVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.34, 1.56, 0.64, 1] },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.6 + i * 0.05, duration, ease: 'easeOut' },
      }),
    };

    return { circleVariants, labelVariants };
  },
};
