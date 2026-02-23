import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createSankeyChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const nodeVariants: Variants = {
    hidden: { opacity: 0, scaleX: 0 },
    visible: (column: number) => ({
      opacity: 1,
      scaleX: 1,
      transition: {
        delay: _b + column * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const linkVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (sourceColumn: number) => ({
      opacity: 0.25,
      transition: {
        delay: _b + sourceColumn * _s + 0.3,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    nodeVariants,
    linkVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createSankeyChartMotion();
export const nodeVariants = __defaults.nodeVariants;
export const linkVariants = __defaults.linkVariants;
