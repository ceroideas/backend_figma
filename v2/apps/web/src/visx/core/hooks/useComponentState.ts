import { useState, useCallback, useEffect } from 'react';
import { useAIContext } from './useAIContext';

/**
 * Bidirectional component state: user edits update AI context,
 * AI tool calls can update component state.
 */
export function useComponentState<T extends Record<string, unknown>>(
  componentId: string,
  initialState: T,
): [T, (update: Partial<T>) => void] {
  const [state, setState] = useState<T>(initialState);
  const { setContext, removeContext } = useAIContext();

  // Push state changes to AI context
  useEffect(() => {
    setContext(`component:${componentId}`, state);
  }, [componentId, state, setContext]);

  // Cleanup on unmount
  useEffect(() => {
    return () => { removeContext(`component:${componentId}`); };
  }, [componentId, removeContext]);

  const updateState = useCallback((update: Partial<T>) => {
    setState((prev) => ({ ...prev, ...update }));
  }, []);

  return [state, updateState];
}

/**
 * Registry for component state updaters.
 * The ToolRenderer uses this to dispatch AI-initiated updates.
 */
type StateUpdater = (update: Record<string, unknown>) => void;
const updaters = new Map<string, StateUpdater>();

export function registerComponentUpdater(id: string, updater: StateUpdater) {
  updaters.set(id, updater);
  return () => { updaters.delete(id); };
}

export function dispatchComponentUpdate(id: string, update: Record<string, unknown>) {
  const updater = updaters.get(id);
  if (updater) updater(update);
}
