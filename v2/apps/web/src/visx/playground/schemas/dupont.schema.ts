import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const dupontSchema: ChartSchema = {
  chartType: 'dupont',
  styleControls: [
    { key: 'node.width', label: 'Node width', category: 'Layout', type: 'number', min: 80, max: 200, step: 4 },
    { key: 'node.height', label: 'Node height', category: 'Layout', type: 'number', min: 32, max: 96, step: 4 },
    { key: 'node.radius', label: 'Node corner radius', category: 'Layout', type: 'number', min: 0, max: 20, step: 1 },
    { key: 'link.strokeWidth', label: 'Link stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'link.opacity', label: 'Link opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'label.fontSize', label: 'Label font size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'valueLabel.fontSize', label: 'Value font size', category: 'Typography', type: 'number', min: 10, max: 24, step: 1 },
    { key: 'formulaLabel.fontSize', label: 'Formula font size', category: 'Typography', type: 'number', min: 7, max: 14, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.75, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.25;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const nodeVariants: Variants = {
      hidden: { opacity: 0, scale: 0.7 },
      visible: (level: number) => ({
        opacity: 1,
        scale: 1,
        transition: { delay: level * stagger, duration, ease },
      }),
    };

    const linkVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (level: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: { delay: level * stagger + 0.1, duration, ease },
          opacity: { delay: level * stagger + 0.1, duration },
        },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (level: number) => ({
        opacity: 1,
        transition: { delay: level * stagger + 0.15, duration, ease: 'easeOut' },
      }),
    };

    return { nodeVariants, linkVariants, labelVariants };
  },
};
