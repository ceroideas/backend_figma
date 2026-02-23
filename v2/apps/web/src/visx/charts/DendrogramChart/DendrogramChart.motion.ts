import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createDendrogramChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.05;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const linkVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: {
          delay: _b + i * _s,
          duration: _d,
          ease: _e,
        },
        opacity: {
          delay: _b + i * _s,
          duration: _d,
          ease: 'easeOut',
        },
      },
    }),
  };

  const nodeVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + i * _s + 0.2,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    linkVariants,
    nodeVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createDendrogramChartMotion();
export const linkVariants = __defaults.linkVariants;
export const nodeVariants = __defaults.nodeVariants;
