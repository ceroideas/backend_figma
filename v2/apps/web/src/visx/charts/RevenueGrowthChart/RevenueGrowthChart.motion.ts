import type { Variants, Transition } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createRevenueGrowthMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.04;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const dotVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: { delay: _b + i * _s, duration: _d * 0.5, ease: _e },
    }),
  };

  const bandVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: { delay: _b + i * 0.2, duration: _d * 1.5, ease: _e },
    }),
  };

  const pathVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: { delay: _b + i * 0.3, duration: _d * 2.5, ease: _e },
    }),
  };

  const annotationVariants: Variants = {
    hidden: { opacity: 0, y: 8 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: _b + 0.8 + i * 0.3, duration: _d, ease: _e },
    }),
  };

  return { dotVariants, bandVariants, pathVariants, annotationVariants };
}

// Static defaults for backward compatibility
const __defaults = createRevenueGrowthMotion();
export const dotVariants = __defaults.dotVariants;
export const bandVariants = __defaults.bandVariants;
export const pathVariants = __defaults.pathVariants;
export const annotationVariants = __defaults.annotationVariants;
