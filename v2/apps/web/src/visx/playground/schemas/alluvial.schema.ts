import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const alluvialSchema: ChartSchema = {
  chartType: 'alluvial',
  styleControls: [
    { key: 'nodeWidth', label: 'Node width', category: 'Layout', type: 'number', min: 4, max: 40, step: 1 },
    { key: 'nodePadding', label: 'Node padding', category: 'Layout', type: 'number', min: 2, max: 40, step: 1 },
    { key: 'nodeStrokeWidth', label: 'Node stroke width', category: 'Layout', type: 'number', min: 0, max: 4, step: 0.5 },
    { key: 'ribbon.opacity', label: 'Ribbon opacity', category: 'Colors', type: 'number', min: 0.05, max: 1, step: 0.05 },
    { key: 'ribbon.hoverOpacity', label: 'Ribbon hover opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'label.fontWeight', label: 'Label font weight', category: 'Layout', type: 'number', min: 300, max: 700, step: 100 },
    { key: 'header.fontSize', label: 'Header font size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 4 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 120, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 1.5, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.5;

    const nodeVariants: Variants = {
      hidden: { opacity: 0, scaleX: 0 },
      visible: (stage: number) => ({
        opacity: 1,
        scaleX: 1,
        transition: {
          delay: stage * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const ribbonVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (sourceStage: number) => ({
        opacity: 0.3,
        transition: {
          delay: sourceStage * stagger + 0.3,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    return { nodeVariants, ribbonVariants };
  },
};
