import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createArcDiagramMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.8;
  const _s = params?.stagger ?? 0.05;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const arcVariants: Variants = {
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
        delay: 0.05 * 20 + i * 0.03,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    arcVariants,
    nodeVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createArcDiagramMotion();
export const arcVariants = __defaults.arcVariants;
export const nodeVariants = __defaults.nodeVariants;
