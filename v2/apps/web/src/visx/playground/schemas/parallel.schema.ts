import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const parallelSchema: ChartSchema = {
  chartType: 'parallel',
  styleControls: [
    { key: 'axis.stroke', label: 'Axis color', category: 'Colors', type: 'color' },
    { key: 'tick.stroke', label: 'Tick color', category: 'Colors', type: 'color' },
    { key: 'line.strokeWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'line.opacity', label: 'Line opacity', category: 'Layout', type: 'number', min: 0.05, max: 1, step: 0.05 },
    { key: 'line.hoverStrokeWidth', label: 'Hover line width', category: 'Layout', type: 'number', min: 0.5, max: 8, step: 0.5 },
    { key: 'axis.strokeWidth', label: 'Axis stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'tick.length', label: 'Tick length', category: 'Layout', type: 'number', min: 2, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.5;
    const stagger = (params.stagger as number) ?? 0.08;
    const pathVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: { pathLength: 1, opacity: 1 },
    };
    return { pathVariants, pathTransition: (i: number) => ({
      pathLength: { duration, ease: [0.25, 0.1, 0.25, 1], delay: i * stagger },
      opacity: { duration: duration * 0.2, delay: i * stagger },
    }) };
  },
};
