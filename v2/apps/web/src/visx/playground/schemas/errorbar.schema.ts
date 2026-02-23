import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const errorbarSchema: ChartSchema = {
  chartType: 'errorbar',
  styleControls: [
    { key: 'bar.opacity', label: 'Bar opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'bar.borderRadius', label: 'Bar border radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'whisker.strokeWidth', label: 'Whisker stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'whisker.capWidth', label: 'Whisker cap width', category: 'Layout', type: 'number', min: 2, max: 20, step: 1 },
    { key: 'zeroLine.strokeWidth', label: 'Zero line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.18, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.06;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const barVariants: Variants = {
      hidden: { scaleY: 0 },
      visible: (i: number) => ({
        scaleY: 1,
        transition: { delay: i * stagger, duration, ease },
      }),
    };

    const whiskerVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: i * stagger + 0.35, duration: duration * 0.6, ease },
      }),
    };

    return { barVariants, whiskerVariants };
  },
};
