import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const forcegraphSchema: ChartSchema = {
  chartType: 'forcegraph',
  styleControls: [
    { key: 'node.radius', label: 'Node radius', category: 'Layout', type: 'number', min: 2, max: 20, step: 1 },
    { key: 'node.strokeWidth', label: 'Node stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'edge.strokeWidth', label: 'Edge stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'edge.opacity', label: 'Edge opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Typography', type: 'number', min: 7, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 60, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 60, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 60, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 60, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.6, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.2;
    const ease: any = [0.34, 1.56, 0.64, 1];

    const nodeVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (groupIndex: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: 0.1 + groupIndex * 0.2, duration, ease },
      }),
    };

    const edgeVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: 0.7 + i * 0.03, duration, ease: 'easeOut' },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (groupIndex: number) => ({
        opacity: 1,
        transition: { delay: 0.4 + groupIndex * 0.2, duration, ease: 'easeOut' },
      }),
    };

    return { nodeVariants, edgeVariants, labelVariants };
  },
};
