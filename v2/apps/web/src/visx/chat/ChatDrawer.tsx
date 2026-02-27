import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChatPanel } from './ChatPanel';
import { useTheme } from '@core/theme';

export function ChatDrawer() {
  const { tokens } = useTheme();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Auto-focus the input inside the drawer when it opens
  useEffect(() => {
    if (open) {
      // Small delay to let the animation start and DOM render
      const timer = setTimeout(() => {
        const input = panelRef.current?.querySelector<HTMLInputElement | HTMLTextAreaElement>('input, textarea');
        input?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  return (
    <>
      {/* Floating Action Button */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          width: 52,
          height: 52,
          borderRadius: '50%',
          border: 'none',
          background: tokens.colors.series.blue,
          color: '#fff',
          cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(1, 77, 100, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: tokens.zIndex.modal,
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.08)';
          (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 6px 24px rgba(1, 77, 100, 0.45)';
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)';
          (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 4px 16px rgba(1, 77, 100, 0.35)';
        }}
        aria-label={open ? 'Close chart assistant' : 'Open chart assistant'}
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        )}
      </button>

      {/* Backdrop — conditional so it unmounts when closed */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.15)',
              zIndex: tokens.zIndex.tooltip,
            }}
          />
        )}
      </AnimatePresence>

      {/* Panel — always rendered to preserve chat state across open/close.
          Slides off-screen when closed instead of unmounting. */}
      <motion.div
        ref={panelRef}
        initial={false}
        animate={{ x: open ? 0 : '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        // Trap keyboard events inside the drawer only when open
        onKeyDown={open ? e => e.stopPropagation() : undefined}
        onKeyUp={open ? e => e.stopPropagation() : undefined}
        style={{
          position: 'fixed',
          top: 0,
          right: 0,
          bottom: 0,
          width: 660,
          maxWidth: '100vw',
          zIndex: tokens.zIndex.modal,
          boxShadow: tokens.shadows.modal,
          borderLeft: `1px solid ${tokens.colors.border}`,
          background: tokens.colors.surface,
          display: 'flex',
          flexDirection: 'column',
          pointerEvents: open ? 'auto' : 'none',
        }}
        aria-hidden={!open}
      >
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <ChatPanel />
        </div>
      </motion.div>
    </>
  );
}
