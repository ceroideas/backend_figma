import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const wardleymapSchema: ChartSchema = {
  chartType: 'wardleymap',
  styleControls: [
    { key: 'node.fill', label: 'Node fill color', category: 'Colors', type: 'color' },
    { key: 'node.stroke', label: 'Node stroke color', category: 'Colors', type: 'color' },
    { key: 'edge.stroke', label: 'Edge color', category: 'Colors', type: 'color' },
    { key: 'stageBoundary.stroke', label: 'Stage boundary color', category: 'Colors', type: 'color' },
    { key: 'stageLabel.fill', label: 'Stage label color', category: 'Colors', type: 'color' },
    { key: 'nodeLabel.fill', label: 'Node label color', category: 'Colors', type: 'color' },
    { key: 'node.r', label: 'Node radius', category: 'Layout', type: 'number', min: 3, max: 20, step: 1 },
    { key: 'node.strokeWidth', label: 'Node stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'edge.strokeWidth', label: 'Edge stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'edge.opacity', label: 'Edge opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'stageBoundary.opacity', label: 'Stage boundary opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'nodeLabel.fontSize', label: 'Node label font size', category: 'Layout', type: 'number', min: 6, max: 18, step: 1 },
    { key: 'stageLabel.fontSize', label: 'Stage label font size', category: 'Layout', type: 'number', min: 6, max: 18, step: 1 },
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

    const nodeVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: stagger * i, duration, ease: [0.34, 1.56, 0.64, 1] },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: { delay: stagger * i + 0.15, duration, ease: 'easeOut' },
      }),
    };

    const edgeVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 0.4,
        transition: { delay: 0.8 + 0.04 * i, duration, ease: 'easeOut' },
      }),
    };

    return { nodeVariants, labelVariants, edgeVariants };
  },
};
