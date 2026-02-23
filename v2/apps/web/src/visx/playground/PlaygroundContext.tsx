import React, { createContext, useContext, useReducer, useCallback } from 'react';
import type { OverrideMap, PlaygroundAction, PlaygroundState } from './playground.types';

const initialState: PlaygroundState = {
  styleOverrides: {},
  motionOverrides: {},
};

function reducer(state: PlaygroundState, action: PlaygroundAction): PlaygroundState {
  switch (action.type) {
    case 'SET_OVERRIDE': {
      const isMotion = action.key.startsWith('motion.');
      const cleanKey = isMotion ? action.key.slice(7) : action.key;
      const target = isMotion ? 'motionOverrides' : 'styleOverrides';
      return {
        ...state,
        [target]: { ...state[target], [cleanKey]: action.value },
      };
    }
    case 'RESET_ALL':
      return initialState;
    case 'LOAD_OVERRIDES':
      return {
        styleOverrides: { ...action.overrides },
        motionOverrides: {},
      };
    default:
      return state;
  }
}

interface PlaygroundContextValue {
  state: PlaygroundState;
  setOverride: (key: string, value: string | number | boolean) => void;
  resetAll: () => void;
}

const PlaygroundCtx = createContext<PlaygroundContextValue | null>(null);

export function PlaygroundProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const setOverride = useCallback(
    (key: string, value: string | number | boolean) =>
      dispatch({ type: 'SET_OVERRIDE', key, value }),
    [],
  );

  const resetAll = useCallback(() => dispatch({ type: 'RESET_ALL' }), []);

  return (
    <PlaygroundCtx.Provider value={{ state, setOverride, resetAll }}>
      {children}
    </PlaygroundCtx.Provider>
  );
}

export function usePlayground(): PlaygroundContextValue {
  const ctx = useContext(PlaygroundCtx);
  if (!ctx) throw new Error('usePlayground must be used within PlaygroundProvider');
  return ctx;
}
