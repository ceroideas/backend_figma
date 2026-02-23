import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createFeatureImportanceMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const barVariants: Variants = {
    hidden: { scaleX: 0 },
    visible: (i: number) => ({
      scaleX: 1,
      transition: { delay: _b + i * _s, duration: _d, ease: _e },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + i * _s + _d * 0.6, duration: 0.3 },
    }),
  };

  return { barVariants, labelVariants };
}

const __defaults = createFeatureImportanceMotion();
export const barVariants = __defaults.barVariants;
export const labelVariants = __defaults.labelVariants;
