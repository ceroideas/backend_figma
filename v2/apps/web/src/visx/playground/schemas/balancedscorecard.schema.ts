import type { ChartSchema } from '../playground.types';
import type { Variants } from 'framer-motion';

export const balancedscorecardSchema: ChartSchema = {
  chartType: 'balancedscorecard',
  styleControls: [
    { key: 'gap', label: 'Quadrant gap', category: 'Layout', type: 'number', min: 4, max: 48, step: 2 },
    { key: 'headerHeight', label: 'Header height', category: 'Layout', type: 'number', min: 20, max: 56, step: 2 },
    { key: 'barHeight', label: 'Bar height', category: 'Layout', type: 'number', min: 4, max: 24, step: 1 },
    { key: 'barRadius', label: 'Bar corner radius', category: 'Layout', type: 'number', min: 0, max: 12, step: 1 },
    { key: 'targetMarkerSize', label: 'Target marker size', category: 'Layout', type: 'number', min: 2, max: 16, step: 1 },
    { key: 'quadrantRadius', label: 'Quadrant corner radius', category: 'Layout', type: 'number', min: 0, max: 16, step: 1 },
    { key: 'kpiLabel.fontSize', label: 'KPI label size', category: 'Layout', type: 'number', min: 8, max: 16, step: 0.5 },
    { key: 'valueLabel.fontSize', label: 'Value label size', category: 'Layout', type: 'number', min: 8, max: 16, step: 1 },
    { key: 'headerLabel.fontSize', label: 'Header label size', category: 'Layout', type: 'number', min: 8, max: 18, step: 1 },
    { key: 'centerScore.fontSize', label: 'Center score size', category: 'Layout', type: 'number', min: 16, max: 48, step: 2 },
    { key: 'margin.top', label: 'Top margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.right', label: 'Right margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.bottom', label: 'Bottom margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
    { key: 'margin.left', label: 'Left margin', category: 'Layout', type: 'number', min: 0, max: 80, step: 4 },
  ],
  motionControls: [
    { key: 'motion.duration', label: 'Duration', category: 'Animation', type: 'number', min: 0.1, max: 1.5, step: 0.1 },
    { key: 'motion.stagger', label: 'Stagger delay', category: 'Animation', type: 'number', min: 0, max: 0.3, step: 0.01 },
  ],
  buildVariants: (params) => {
    const duration = (params.duration as number) ?? 0.5;
    const stagger = (params.stagger as number) ?? 0.1;

    const quadrantVariants: Variants = {
      hidden: { opacity: 0 },
      visible: (i: number) => ({
        opacity: 1,
        transition: {
          delay: i * stagger,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const barVariants: Variants = {
      hidden: { scaleX: 0, transformOrigin: 'left center' },
      visible: (i: number) => ({
        scaleX: 1,
        transformOrigin: 'left center',
        transition: {
          delay: 0.2 + i * 0.04,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const targetVariants: Variants = {
      hidden: { opacity: 0, scale: 0 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: {
          delay: 0.5 + i * 0.04,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const badgeVariants: Variants = {
      hidden: { opacity: 0, scale: 0.6 },
      visible: (i: number) => ({
        opacity: 1,
        scale: 1,
        transition: {
          delay: 0.6 + i * 0.04,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      }),
    };

    const centerVariants: Variants = {
      hidden: { opacity: 0, scale: 0.8 },
      visible: {
        opacity: 1,
        scale: 1,
        transition: {
          delay: 0.8,
          duration,
          ease: [0.25, 0.1, 0.25, 1],
        },
      },
    };

    return { quadrantVariants, barVariants, targetVariants, badgeVariants, centerVariants };
  },
};
