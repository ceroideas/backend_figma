import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDuPontChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.25;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const nodeVariants: Variants = {
    hidden: { opacity: 0, scale: 0.7 },
    visible: (level: number) => ({
      opacity: 1,
      scale: 1,
      transition: {
        delay: _b + level * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const linkVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (level: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { delay: _b + level * _s + 0.1, duration: _d, ease: _e },
        opacity: { delay: _b + level * _s + 0.1, duration: _d },
      },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (level: number) => ({
      opacity: 1,
      transition: {
        delay: _b + level * _s + 0.15,
        duration: _d,
        ease: 'easeOut',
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
const __defaults = createDuPontChartMotion();
export const nodeVariants = __defaults.nodeVariants;
export const linkVariants = __defaults.linkVariants;
export const labelVariants = __defaults.labelVariants;
