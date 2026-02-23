import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const yieldcurveSchema: ChartSchema = {
  chartType: 'yieldcurve',
  styleControls: [
    { key: 'curves.Current.color', label: 'Current curve color', category: 'Colors', type: 'color' },
    { key: 'curves.1 Year Ago.color', label: '1 Year Ago curve color', category: 'Colors', type: 'color' },
    { key: 'curves.Inverted (2006).color', label: 'Inverted curve color', category: 'Colors', type: 'color' },
    { key: 'label.color', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'curves.Current.strokeWidth', label: 'Current stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'curves.1 Year Ago.strokeWidth', label: '1 Year Ago stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'curves.Inverted (2006).strokeWidth', label: 'Inverted stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 8, step: 0.5 },
    { key: 'dot.opacity', label: 'Dot opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 4, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 2, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.0;
    const stagger = (params.stagger as number) ?? 0.5;

    const lineDrawVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (i: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const dotVariants: Variants = {
      hidden: { opacity: 0, scale: 0 },
      visible: (delay: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { lineDrawVariants, dotVariants };
  },
};
