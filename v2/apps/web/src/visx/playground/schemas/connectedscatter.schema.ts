import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const connectedscatterSchema: ChartSchema = {
  chartType: 'connectedscatter',
  styleControls: [
    { key: 'path.stroke', label: 'Path color', category: 'Colors', type: 'color' },
    { key: 'dot.fill', label: 'Dot fill color', category: 'Colors', type: 'color' },
    { key: 'dot.stroke', label: 'Dot stroke color', category: 'Colors', type: 'color' },
    { key: 'arrow.fill', label: 'Arrow color', category: 'Colors', type: 'color' },
    { key: 'path.strokeWidth', label: 'Path stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'dot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0, max: 6, step: 0.5 },
    { key: 'arrow.size', label: 'Arrow size', category: 'Layout', type: 'number', min: 2, max: 12, step: 1 },
    { key: 'arrow.opacity', label: 'Arrow opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'yearLabel.fontSize', label: 'Year label font size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.5, max: 6, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.9, step: 0.05 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 2;
    const stagger = (params.stagger as number) ?? 0.3;
    const ease: [number, number, number, number] = [0.25, 0.1, 0.25, 1];
    const pathVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: { pathLength: 1, opacity: 1 },
    };
    const dotVariants: Variants = {
      hidden: { scale: 0, opacity: 0 },
      visible: (i: number) => ({
        scale: 1,
        opacity: 1,
        transition: {
          delay: 2.0 + i * 0.3,
          duration: duration * 0.15,
          ease,
        },
      }),
    };
    const arrowVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: 2.0 + i * 0.15,
          duration: duration * 0.15,
        },
      }),
    };
    const labelVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: 2.0 + i * 0.3 + 0.15,
          duration: duration * 0.15,
        },
      }),
    };
    return { pathVariants, dotVariants, arrowVariants, labelVariants };
  },
};
