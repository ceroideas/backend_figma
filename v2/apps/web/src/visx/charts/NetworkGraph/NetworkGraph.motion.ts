import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createNetworkGraphMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.6;
  const _s = params?.stagger ?? 0.02;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const edgeVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 0.3,
      transition: {
        delay: _b + i * _s,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  const nodeVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (groupIndex: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: 0.5 + groupIndex * 0.15,
        duration: _d,
        ease: _e,
      },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (groupIndex: number) => ({
      opacity: 1,
      transition: {
        delay: 0.8 + groupIndex * 0.15,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    edgeVariants,
    nodeVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createNetworkGraphMotion();
export const edgeVariants = __defaults.edgeVariants;
export const nodeVariants = __defaults.nodeVariants;
export const labelVariants = __defaults.labelVariants;
