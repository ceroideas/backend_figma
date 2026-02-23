import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createForceGraphMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.2;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const nodeVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (groupIndex: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + 0.1 + groupIndex * 0.2,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /** Edges fade in after nodes are visible */
  const edgeVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 0.7 + i * 0.03,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  /** Labels appear after nodes */
  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (groupIndex: number) => ({
      opacity: 1,
      transition: {
        delay: _b + 0.4 + groupIndex * 0.2,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    nodeVariants,
    edgeVariants,
    labelVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createForceGraphMotion();
export const nodeVariants = __defaults.nodeVariants;
export const edgeVariants = __defaults.edgeVariants;
export const labelVariants = __defaults.labelVariants;
