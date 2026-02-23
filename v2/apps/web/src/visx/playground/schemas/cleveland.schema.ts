import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const clevelandSchema: ChartSchema = {
  chartType: 'cleveland',
  styleControls: [
    { key: 'line.stroke', label: 'Line color', category: 'Colors', type: 'color' },
    { key: 'dot.fill', label: 'Dot fill color', category: 'Colors', type: 'color' },
    { key: 'dot.stroke', label: 'Dot stroke color', category: 'Colors', type: 'color' },
    { key: 'line.strokeWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'dot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 200, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.35, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.21, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.45;
    const stagger = (params.stagger as number) ?? 0.07;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const lineVariants: Variants = {
      hidden: { scaleX: 0, transformOrigin: 'left' },
      visible: (i: number) => ({
        scaleX: 1,
        transformOrigin: 'left',
        transition: { delay: i * stagger, duration, ease },
      }),
    };
    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: i * stagger + 0.3, duration, ease },
      }),
    };
    return { lineVariants, dotVariants };
  },
};
