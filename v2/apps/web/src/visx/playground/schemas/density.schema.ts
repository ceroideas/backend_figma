import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const densitySchema: ChartSchema = {
  chartType: 'density',
  styleControls: [
    { key: 'area.fillOpacity', label: 'Area fill opacity', category: 'Colors', type: 'number', min: 0, max: 1, step: 0.05 },
    { key: 'area.strokeWidth', label: 'Area stroke width', category: 'Layout', type: 'number', min: 0.5, max: 6, step: 0.5 },
    { key: 'rug.strokeWidth', label: 'Rug stroke width', category: 'Layout', type: 'number', min: 0.5, max: 4, step: 0.5 },
    { key: 'rug.height', label: 'Rug tick height', category: 'Layout', type: 'number', min: 4, max: 20, step: 1 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 1 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 3, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.06, step: 0.005 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 1.0;
    const stagger = (params.stagger as number) ?? 0.02;
    const ease: any = [0.25, 0.1, 0.25, 1];

    const areaRevealVariants: Variants = {
      hidden: { clipPath: 'inset(0 100% 0 0)' },
      visible: {
        clipPath: 'inset(0 0% 0 0)',
        transition: { duration, ease },
      },
    };

    const rugVariants: Variants = {
      hidden: { scaleY: 0, opacity: 0, transformOrigin: 'bottom' },
      visible: (i: number) => ({
        scaleY: 1,
        opacity: 0.5,
        transformOrigin: 'bottom',
        transition: { delay: i * stagger + 0.6, duration, ease },
      }),
    };

    return { areaRevealVariants, rugVariants };
  },
};
