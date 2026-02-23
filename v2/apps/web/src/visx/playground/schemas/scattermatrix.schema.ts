import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const scattermatrixSchema: ChartSchema = {
  chartType: 'scattermatrix',
  styleControls: [
    { key: 'dot.color', label: 'Dot color', category: 'Colors', type: 'color' },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 8, step: 0.5 },
    { key: 'dot.opacity', label: 'Dot opacity', category: 'Layout', type: 'number', min: 0.1, max: 1, step: 0.05 },
    { key: 'dot.hoverRadius', label: 'Hover dot radius', category: 'Layout', type: 'number', min: 2, max: 12, step: 0.5 },
    { key: 'cell.borderColor', label: 'Cell border color', category: 'Colors', type: 'color' },
    { key: 'cell.borderWidth', label: 'Cell border width', category: 'Layout', type: 'number', min: 0, max: 2, step: 0.5 },
    { key: 'diagonal.background', label: 'Diagonal background', category: 'Colors', type: 'color' },
    { key: 'diagonal.textColor', label: 'Diagonal text color', category: 'Colors', type: 'color' },
    { key: 'diagonal.fontSize', label: 'Diagonal font size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'axisLabel.color', label: 'Axis label color', category: 'Colors', type: 'color' },
    { key: 'axisLabel.fontSize', label: 'Axis label font size', category: 'Layout', type: 'number', min: 7, max: 14, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 2, step: 0.05 },
    { key: 'motion.stagger', label: 'Cell stagger', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.35;
    const stagger = (params.stagger as number) ?? 0.05;

    const dotVariants: Variants = {
      hidden: { opacity: 0, scale: 0 },
      visible: (encoded: number) => {
        const cellIndex = Math.floor(encoded / 1000);
        const dotIndex = encoded % 1000;
        return {
          opacity: 1,
          scale: 1,
          transition: {
            delay: cellIndex * stagger + dotIndex * 0.01,
            duration,
            ease: [0.25, 0.1, 0.25, 1],
          },
        };
      },
    };

    return { dotVariants };
  },
};
