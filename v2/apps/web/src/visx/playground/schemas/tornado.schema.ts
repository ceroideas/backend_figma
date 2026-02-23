import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const tornadoSchema: ChartSchema = {
  chartType: 'tornado',
  styleControls: [
    { key: 'bar.positiveColor', label: 'Positive bar color', category: 'Colors', type: 'color' },
    { key: 'bar.negativeColor', label: 'Negative bar color', category: 'Colors', type: 'color' },
    { key: 'centerLine.stroke', label: 'Center line color', category: 'Colors', type: 'color' },
    { key: 'label.color', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'bar.barRadius', label: 'Bar radius', category: 'Layout', type: 'number', min: 0, max: 8, step: 1 },
    { key: 'bar.barOpacity', label: 'Bar opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'bar.hoverOpacity', label: 'Hover opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'centerLine.strokeWidth', label: 'Center line stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.07;

    const barLeftVariants: Variants = {
      hidden: { scaleX: 0, transformOrigin: 'right' },
      visible: (i: number) => ({
        scaleX: 1,
        transformOrigin: 'right',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const barRightVariants: Variants = {
      hidden: { scaleX: 0, transformOrigin: 'left' },
      visible: (i: number) => ({
        scaleX: 1,
        transformOrigin: 'left',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { barLeftVariants, barRightVariants };
  },
};
