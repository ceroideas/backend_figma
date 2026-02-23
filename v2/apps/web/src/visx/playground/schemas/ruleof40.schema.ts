import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const ruleof40Schema: ChartSchema = {
  chartType: 'ruleof40',
  styleControls: [
    { key: 'dot.defaultColor', label: 'Peer dot color', category: 'Colors', type: 'color' },
    { key: 'dot.ownColor', label: 'Own dot color', category: 'Colors', type: 'color' },
    { key: 'dot.stroke', label: 'Dot stroke color', category: 'Colors', type: 'color' },
    { key: 'ruleLine.stroke', label: 'Rule line color', category: 'Colors', type: 'color' },
    { key: 'passRegion.fill', label: 'Pass region color', category: 'Colors', type: 'color' },
    { key: 'failRegion.fill', label: 'Fail region color', category: 'Colors', type: 'color' },
    { key: 'zeroLine.stroke', label: 'Zero line color', category: 'Colors', type: 'color' },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 2, max: 16, step: 1 },
    { key: 'dot.ownRadius', label: 'Own dot radius', category: 'Layout', type: 'number', min: 2, max: 20, step: 1 },
    { key: 'dot.opacity', label: 'Dot opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'dot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'passRegion.opacity', label: 'Pass region opacity', category: 'Layout', type: 'number', min: 0, max: 0.3, step: 0.01 },
    { key: 'failRegion.opacity', label: 'Fail region opacity', category: 'Layout', type: 'number', min: 0, max: 0.3, step: 0.01 },
    { key: 'ruleLine.strokeWidth', label: 'Rule line width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.2, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.06;
    const dotVariants: Variants = {
      hidden: { opacity: 0, scale: 0 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };
    const lineVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: { duration, ease: [0.25, 0.1, 0.25, 1] },
      },
    };
    return { dotVariants, lineVariants };
  },
};
