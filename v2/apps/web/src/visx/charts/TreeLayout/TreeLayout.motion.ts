import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createTreeLayoutMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.4;
  const _s = params?.stagger ?? 0.3;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const nodeVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (level: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + level * _s,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /**
   * Links draw in after corresponding nodes.
   * Custom value is the target node's level.
   */
  const linkVariants: Variants = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (level: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        delay: _b + level * _s + 0.15,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (level: number) => ({
      opacity: 1,
      transition: {
        delay: _b + level * _s + 0.2,
        duration: _d,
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
const __defaults = createTreeLayoutMotion();
export const nodeVariants = __defaults.nodeVariants;
export const linkVariants = __defaults.linkVariants;
export const labelVariants = __defaults.labelVariants;
