import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const sankeySchema: ChartSchema = {
  chartType: 'sankey',
  styleControls: [
    { key: 'nodeStroke', label: 'Node stroke color', category: 'Colors', type: 'color' },
    { key: 'nodeStrokeWidth', label: 'Node stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'nodeWidth', label: 'Node width', category: 'Layout', type: 'number', min: 4, max: 40, step: 1 },
    { key: 'nodePadding', label: 'Node padding', category: 'Layout', type: 'number', min: 2, max: 40, step: 1 },
    { key: 'link.opacity', label: 'Link opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'link.hoverOpacity', label: 'Link hover opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'label.fill', label: 'Label color', category: 'Colors', type: 'color' },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 160, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Column stagger', category: 'Animation', type: 'number', min: 0, max: 1, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.5;

    const nodeVariants: Variants = {
      hidden: { opacity: 0, scaleX: 0 },
      visible: (column: number) => ({
        opacity: 1,
        scaleX: 1,
        transition: {
          delay: column * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const linkVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (sourceColumn: number) => ({
        opacity: 0.25,
        transition: {
          delay: sourceColumn * stagger + 0.3,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    return { nodeVariants, linkVariants };
  },
};
