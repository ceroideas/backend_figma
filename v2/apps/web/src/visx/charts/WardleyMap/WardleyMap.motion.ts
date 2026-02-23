import type { Variants } from 'framer-motion';
import type { MotionParams } from '@core/utils/motionFactories';

export function createWardleyMapMotion(params?: MotionParams) {
  const _d = params?.duration ?? 0.5;
  const _s = params?.stagger ?? 0.06;
  const _e: any = params?.ease ?? [0.34, 1.56, 0.64, 1];
  const _b = params?.delay ?? 0;

  const nodeVariants: Variants = {
    hidden: { scale: 0, opacity: 0 },
    visible: (i: number) => ({
      scale: 1,
      opacity: 1,
      transition: {
        delay: _b + _s * i,
        duration: _d,
        ease: _e,
      },
    }),
  };

  /** Labels appear alongside their node */
  const labelVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 1,
      transition: {
        delay: _b + _s * i + 0.15,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  /** Edges fade in after nodes have appeared.
   *  Custom value = edge index (adds a base delay so edges trail nodes). */
  const edgeVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (i: number) => ({
      opacity: 0.4,
      transition: {
        delay: _b + 0.8 + 0.04 * i,
        duration: _d,
        ease: 'easeOut',
      },
    }),
  };

  return {
    nodeVariants,
    labelVariants,
    edgeVariants,
  };
}

// Static defaults for backward compatibility
const __defaults = createWardleyMapMotion();
export const nodeVariants = __defaults.nodeVariants;
export const labelVariants = __defaults.labelVariants;
export const edgeVariants = __defaults.edgeVariants;
