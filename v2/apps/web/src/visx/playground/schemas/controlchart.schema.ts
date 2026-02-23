import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const controlchartSchema: ChartSchema = {
  chartType: 'controlchart',
  styleControls: [
    { key: 'lineColor', label: 'Line color', category: 'Colors', type: 'color' },
    { key: 'dotFill', label: 'Dot fill color', category: 'Colors', type: 'color' },
    { key: 'outOfControlFill', label: 'Out-of-control dot color', category: 'Colors', type: 'color' },
    { key: 'limitLine.stroke', label: 'Limit line color', category: 'Colors', type: 'color' },
    { key: 'meanLine.stroke', label: 'Mean line color', category: 'Colors', type: 'color' },
    { key: 'labelColor', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'lineWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'dotRadius', label: 'Dot radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'outOfControlRadius', label: 'Out-of-control dot radius', category: 'Layout', type: 'number', min: 2, max: 14, step: 1 },
    { key: 'limitLine.strokeWidth', label: 'Limit line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'meanLine.strokeWidth', label: 'Mean line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'labelFontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 7, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.5, max: 4.8, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.12, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.6;
    const stagger = (params.stagger as number) ?? 0.04;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const clipVariants: Variants = {
      hidden: { width: 0 },
      visible: { width: '100%' },
    };
    const limitLineVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 1,
        transition: { delay: 1.4, duration, ease: 'easeOut' },
      },
    };
    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 1.0 + i * 0.04, duration, ease: 'easeOut' },
      }),
    };
    return { clipVariants, limitLineVariants, dotVariants };
  },
};
