import React, { useState, useCallback, useRef, useEffect } from 'react';

interface ToastState {
  message: string;
  visible: boolean;
}

export function useToast() {
  const [toast, setToast] = useState<ToastState>({ message: '', visible: false });
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((message: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast({ message, visible: true });
    timerRef.current = setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
    }, 2000);
  }, []);

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  return { toast, showToast: show };
}

export function Toast({ message, visible, tokens }: {
  message: string;
  visible: boolean;
  tokens: Record<string, any>;
}) {
  if (!visible && !message) return null;

  return (
    <div style={{
      position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)',
      padding: '8px 16px', fontSize: 12, fontWeight: 500,
      fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
      background: tokens.colors?.textPrimary || '#1a1a1a',
      color: tokens.colors?.surface || '#fff',
      borderRadius: 2, zIndex: 9999,
      opacity: visible ? 1 : 0,
      transition: 'opacity 200ms ease',
      pointerEvents: 'none',
    }}>
      {message}
    </div>
  );
}
