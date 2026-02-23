import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const radiallineSchema: ChartSchema = {
  chartType: 'radialline',
  styleControls: [
    { key: 'line.stroke', label: 'Line color', category: 'Colors', type: 'color' },
    { key: 'area.fill', label: 'Area fill color', category: 'Colors', type: 'color' },
    { key: 'concentricGuide.stroke', label: 'Concentric guide color', category: 'Colors', type: 'color' },
    { key: 'spoke.stroke', label: 'Spoke color', category: 'Colors', type: 'color' },
    { key: 'dot.fill', label: 'Dot fill color', category: 'Colors', type: 'color' },
    { key: 'dot.stroke', label: 'Dot stroke color', category: 'Colors', type: 'color' },
    { key: 'line.strokeWidth', label: 'Line width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'area.fillOpacity', label: 'Area opacity', category: 'Layout', type: 'number', min: 0, max: 0.5, step: 0.01 },
    { key: 'concentricGuide.strokeOpacity', label: 'Guide opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'spoke.strokeOpacity', label: 'Spoke opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'dot.radius', label: 'Dot radius', category: 'Layout', type: 'number', min: 1, max: 8, step: 0.5 },
    { key: 'dot.strokeWidth', label: 'Dot stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.5, max: 5, step: 0.1 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 2;
    const pathVariants: Variants = {
      hidden: { pathLength: 0, opacity: 0 },
      visible: {
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: {
            duration,
            ease: [0.25, 0.1, 0.25, 1],
          },
          opacity: {
            duration: duration * 0.15,
            ease: 'easeOut',
          },
        },
      },
    };
    const areaVariants: Variants = {
      hidden: { opacity: 0 },
      visible: {
        opacity: 0.1,
        transition: {
          delay: 0.5,
          duration: duration * 0.4,
          ease: 'easeOut',
        },
      },
    };
    return { pathVariants, areaVariants };
  },
};
