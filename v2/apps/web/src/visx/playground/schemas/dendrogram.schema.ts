import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const dendrogramSchema: ChartSchema = {
  chartType: 'dendrogram',
  styleControls: [
    { key: 'link.strokeWidth', label: 'Link stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'node.root.radius', label: 'Root node radius', category: 'Layout', type: 'number', min: 4, max: 20, step: 1 },
    { key: 'node.category.radius', label: 'Category node radius', category: 'Layout', type: 'number', min: 2, max: 16, step: 1 },
    { key: 'node.leaf.radius', label: 'Leaf node radius', category: 'Layout', type: 'number', min: 1, max: 12, step: 1 },
    { key: 'label.category.fontSize', label: 'Category label size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'label.leaf.fontSize', label: 'Leaf label size', category: 'Typography', type: 'number', min: 8, max: 16, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.2, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.15, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.4;
    const stagger = (params.stagger as number) ?? 0.05;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const linkVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: (i: number) => ({
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: { delay: i * stagger, duration, ease },
          opacity: { delay: i * stagger, duration: duration * 0.5, ease: 'easeOut' },
        },
      }),
    };

    const nodeVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: i * stagger + 0.2,
          duration,
          ease,
        },
      }),
    };

    return { linkVariants, nodeVariants };
  },
};
