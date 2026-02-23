import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const treelayoutSchema: ChartSchema = {
  chartType: 'treelayout',
  styleControls: [
    { key: 'nodeFill', label: 'Node fill color', category: 'Colors', type: 'color' },
    { key: 'nodeStroke', label: 'Node stroke color', category: 'Colors', type: 'color' },
    { key: 'link.stroke', label: 'Link color', category: 'Colors', type: 'color' },
    { key: 'label.fill', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'roleLabel.fill', label: 'Role label color', category: 'Colors', type: 'color' },
    { key: 'nodeRadius', label: 'Node radius', category: 'Layout', type: 'number', min: 3, max: 20, step: 1 },
    { key: 'nodeStrokeWidth', label: 'Node stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'link.strokeWidth', label: 'Link stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'link.opacity', label: 'Link opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 6, max: 18, step: 1 },
    { key: 'roleLabel.fontSize', label: 'Role label font size', category: 'Layout', type: 'number', min: 6, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.1 },
    { key: 'motion.stagger', label: 'Level stagger delay', category: 'Animation', type: 'number', min: 0, max: 1, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.3;

    const nodeVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (level: number) => ({
        scale: 1,
        opacity: 1,
        transition: { delay: level * stagger, duration, ease: [0.34, 1.56, 0.64, 1] },
      }),
    };

    const linkVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (level: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: { delay: level * stagger + 0.15, duration, ease: 'easeOut' },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (level: number) => ({
        opacity: 1,
        transition: { delay: level * stagger + 0.2, duration },
      }),
    };

    return { nodeVariants, linkVariants, labelVariants };
  },
};
