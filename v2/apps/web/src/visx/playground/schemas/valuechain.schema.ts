import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const valuechainSchema: ChartSchema = {
  chartType: 'valuechain',
  styleControls: [
    { key: 'supportFill', label: 'Support fill color', category: 'Colors', type: 'color' },
    { key: 'marginLabel.fill', label: 'Margin label color', category: 'Colors', type: 'color' },
    { key: 'marginArrow.stroke', label: 'Margin arrow color', category: 'Colors', type: 'color' },
    { key: 'supportFillOpacity', label: 'Support fill opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'gap', label: 'Chevron gap', category: 'Layout', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'marginArrow.strokeWidth', label: 'Margin arrow stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'marginLabel.fontSize', label: 'Margin label font size', category: 'Layout', type: 'number', min: 8, max: 24, step: 1 },
    { key: 'primaryLabel.fontSize', label: 'Primary label font size', category: 'Layout', type: 'number', min: 8, max: 20, step: 1 },
    { key: 'supportLabel.fontSize', label: 'Support label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.5, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.15;

    const chevronVariants: Variants = {
      hidden: { scaleX: 0, opacity: 0 },
      visible: (i: number) => ({
        scaleX: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const supportVariants: Variants = {
      hidden: { opacity: 0, y: -12 },
      visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: i * stagger + 0.3, duration, ease: 'easeOut' },
      }),
    };

    const marginVariants: Variants = {
      hidden: { opacity: 0, x: 8 },
      visible: {
        opacity: 1,
        x: 0,
        transition: { delay: 0.9, duration, ease: 'easeOut' },
      },
    };

    return { chevronVariants, supportVariants, labelVariants, marginVariants };
  },
};
