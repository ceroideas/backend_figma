import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDecisionTreeChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.15;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const nodeVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const linkVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { delay: _b + 0.2 + i * 0.12, duration: _d, ease: _e },
        opacity: { delay: _b + 0.2 + i * 0.12, duration: _d },
      },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 0.4 + i * 0.12,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    nodeVariants,
    linkVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createDecisionTreeChartMotion();
export const nodeVariants = __defaults.nodeVariants;
export const linkVariants = __defaults.linkVariants;
export const labelVariants = __defaults.labelVariants;
