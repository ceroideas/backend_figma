import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createAlluvialChartMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.25, 0.1, 0.25, 1];
  const _b = params?.delay ?? 0;

  const nodeVariants: Variants = {
    hidden: { opacity: 0, scaleX: 0 },
    visible: (stage: number) => ({
      opacity: 1,
      scaleX: 1,
      transition: {
        delay: _b + stage * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const ribbonVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (sourceStage: number) => ({
      opacity: 0.3,
      transition: {
        delay: _b + sourceStage * _s + 0.3,
        duration: _d,
        ease: _e,
      },
    }),
  };

  return {
    nodeVariants,
    ribbonVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createAlluvialChartMotion();
export const nodeVariants = __defaults.nodeVariants;
export const ribbonVariants = __defaults.ribbonVariants;
