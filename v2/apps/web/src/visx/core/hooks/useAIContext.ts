import React, { createContext, useContext, useCallback, useRef } from 'react';
import type { AIContext } from '@core/types';

interface AIContextValue {
  getContext: () => AIContext;
  setContext: (key: string, value: unknown) => void;
  removeContext: (key: string) => void;
}

const AICtx = createContext<AIContextValue | null>(null);

export function AIContextProvider({ children }: { children: React.ReactNode }) {
  const contextRef = useRef<AIContext>({});

  const getContext = useCallback(() => ({ ...contextRef.current }), []);

  const setContext = useCallback((key: string, value: unknown) => {
    contextRef.current = { ...contextRef.current, [key]: value };
  }, []);

  const removeContext = useCallback((key: string) => {
    const next = { ...contextRef.current };
    delete next[key];
    contextRef.current = next;
  }, []);

  return React.createElement(AICtx.Provider, {
    value: { getContext, setContext, removeContext },
    children,
  });
}

export function useAIContext(): AIContextValue {
  const ctx = useContext(AICtx);
  if (!ctx) {
    // Return a no-op fallback when outside provider
    return {
      getContext: () => ({}),
      setContext: () => {},
      removeContext: () => {},
    };
  }
  return ctx;
}
