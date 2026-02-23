import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const decisiontreeSchema: ChartSchema = {
  chartType: 'decisiontree',
  styleControls: [
    { key: 'decision.size', label: 'Decision node size', category: 'Layout', type: 'number', min: 12, max: 48, step: 1 },
    { key: 'decision.strokeWidth', label: 'Decision stroke width', category: 'Layout', type: 'number', min: 1, max: 6, step: 0.5 },
    { key: 'decision.fillOpacity', label: 'Decision fill opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'chance.r', label: 'Chance node radius', category: 'Layout', type: 'number', min: 8, max: 36, step: 1 },
    { key: 'chance.strokeWidth', label: 'Chance stroke width', category: 'Layout', type: 'number', min: 1, max: 6, step: 0.5 },
    { key: 'chance.fillOpacity', label: 'Chance fill opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'outcome.rx', label: 'Outcome corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'outcome.strokeWidth', label: 'Outcome stroke width', category: 'Layout', type: 'number', min: 1, max: 6, step: 0.5 },
    { key: 'link.strokeWidth', label: 'Link stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'link.opacity', label: 'Link opacity', category: 'Colors', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'nodeLabel.fontSize', label: 'Node label size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'branchLabel.fontSize', label: 'Branch label size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.45, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.15;
    const ease: any = [0.34, 1.56, 0.64, 1];

    const nodeVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease,
        },
      }),
    };

    const linkVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (i: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: { delay: 0.2 + i * 0.12, duration, ease },
          opacity: { delay: 0.2 + i * 0.12, duration },
        },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: 0.4 + i * 0.12,
          duration,
          ease,
        },
      }),
    };

    return { nodeVariants, linkVariants, labelVariants };
  },
};
