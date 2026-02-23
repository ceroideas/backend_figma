import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const networkSchema: ChartSchema = {
  chartType: 'network',
  styleControls: [
    { key: 'edge.stroke', label: 'Edge color', category: 'Colors', type: 'color' },
    { key: 'node.stroke', label: 'Node stroke color', category: 'Colors', type: 'color' },
    { key: 'edge.opacity', label: 'Edge opacity', category: 'Layout', type: 'number', min: 0.05, max: 1, step: 0.05 },
    { key: 'edge.minWidth', label: 'Edge min width', category: 'Layout', type: 'number', min: 0.25, max: 4, step: 0.25 },
    { key: 'edge.maxWidth', label: 'Edge max width', category: 'Layout', type: 'number', min: 0.5, max: 8, step: 0.5 },
    { key: 'node.strokeWidth', label: 'Node stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'node.minRadius', label: 'Node min radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'node.maxRadius', label: 'Node max radius', category: 'Layout', type: 'number', min: 6, max: 24, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.1, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.6;
    const stagger = (params.stagger as number) ?? 0.02;
    const edgeVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 0.3,
        transition: { delay: i * stagger, duration, ease: 'easeOut' },
      }),
    };
    const nodeVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (groupIndex: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.5 + groupIndex * 0.15, duration: duration * 0.75, ease: [0.34, 1.56, 0.64, 1] },
      }),
    };
    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (groupIndex: number) => ({
        opacity: 1,
        transition: { delay: 0.8 + groupIndex * 0.15, duration: duration * 0.67, ease: 'easeOut' },
      }),
    };
    return { edgeVariants, nodeVariants, labelVariants };
  },
};
