import React, { useContext } from 'react';
import { useInView } from 'framer-motion';

const InViewContext = React.createContext(true);

interface InViewProviderProps {
  rootRef: React.RefObject<HTMLElement | null>;
  children: React.ReactNode;
}

/**
 * Observes an HTML element (via `rootRef`) for viewport intersection and
 * distributes the resulting `inView` boolean through context.
 *
 * This works around Safari's IntersectionObserver bug where SVG child
 * elements (<rect>, <path>, <circle>, <g>) are never reported as
 * intersecting. By observing the parent HTML container (e.g. ChartShell's
 * <div>) instead, all descendant chart elements react correctly.
 */
export function InViewProvider({ rootRef, children }: InViewProviderProps) {
  const inView = useInView(rootRef, { once: true, amount: 0 });

  return (
    <InViewContext.Provider value={inView}>
      {children}
    </InViewContext.Provider>
  );
}

/** Returns `true` once the enclosing ChartShell's HTML container scrolls into view. */
export function useChartInView(): boolean {
  return useContext(InViewContext);
}
