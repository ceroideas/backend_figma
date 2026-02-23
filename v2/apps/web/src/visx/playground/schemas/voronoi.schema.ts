import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const voronoiSchema: ChartSchema = {
  chartType: 'voronoi',
  styleControls: [
    { key: 'cell.stroke', label: 'Cell stroke color', category: 'Colors', type: 'color' },
    { key: 'dot.stroke', label: 'Dot stroke color', category: 'Colors', type: 'color' },
    { key: 'cell.fillOpacity', label: 'Cell fill opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'cell.hoverFillOpacity', label: 'Cell hover opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'cell.strokeWidth', label: 'Cell stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 10, step: 0.5 },
    { key: 'dot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'legend.gap', label: 'Legend gap', category: 'Layout', type: 'number', min: 4, max: 48, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.2, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.3;
    const stagger = (params.stagger as number) ?? 0.04;

    const cellVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.6 + i * 0.04, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    return { cellVariants, dotVariants };
  },
};
