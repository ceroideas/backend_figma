import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const synergybridgeSchema: ChartSchema = {
  chartType: 'synergybridge',
  styleControls: [
    { key: 'bar.standaloneColor', label: 'Standalone bar color', category: 'Colors', type: 'color' },
    { key: 'bar.synergyColor', label: 'Synergy bar color', category: 'Colors', type: 'color' },
    { key: 'bar.costColor', label: 'Cost bar color', category: 'Colors', type: 'color' },
    { key: 'bar.combinedColor', label: 'Combined bar color', category: 'Colors', type: 'color' },
    { key: 'connector.stroke', label: 'Connector color', category: 'Colors', type: 'color' },
    { key: 'bar.borderRadius', label: 'Bar border radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'bar.opacity', label: 'Bar opacity', category: 'Layout', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'connector.strokeWidth', label: 'Connector stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'legend.dotSize', label: 'Legend dot size', category: 'Layout', type: 'number', min: 4, max: 16, step: 1 },
    { key: 'legend.gap', label: 'Legend gap', category: 'Layout', type: 'number', min: 4, max: 48, step: 1 },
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
    const stagger = (params.stagger as number) ?? 0.1;

    const barVariants: Variants = {
      hidden: { scaleY: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger, duration, ease: [0.25, 0.1, 0.25, 1] },
      }),
    };

    const labelVariants: Variants = {
      hidden: { opacity: 0, y: 4 },
      visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * stagger + 0.25, duration },
      }),
    };

    return { barVariants, labelVariants };
  },
};
