import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const paretoSchema: ChartSchema = {
  chartType: 'pareto',
  styleControls: [
    { key: 'bar.fill', label: 'Bar color', category: 'Colors', type: 'color' },
    { key: 'bar.hoverFill', label: 'Bar hover color', category: 'Colors', type: 'color' },
    { key: 'line.stroke', label: 'Cumulative line color', category: 'Colors', type: 'color' },
    { key: 'dot.fill', label: 'Dot color', category: 'Colors', type: 'color' },
    { key: 'bar.borderRadius', label: 'Bar corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'line.strokeWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 10, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.06;
    const barVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const lineVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: { pathLength: 1, opacity: 1 },
    };
    const dotVariants: Variants = {
      hidden: { scale: 0 },
      visible: (i: number) => ({
        scale: 1,
        transition: { delay: 0.5 + i * 0.06, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    return { barVariants, lineVariants, dotVariants };
  },
};
