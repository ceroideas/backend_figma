import React, { useEffect } from 'react';
import { useTheme } from '@core/theme';

interface FullscreenModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function FullscreenModal({ isOpen, onClose, title, children }: FullscreenModalProps) {
  const { tokens } = useTheme();
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: tokens.zIndex.overlay,
        background: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          maxWidth: '90vw',
          marginBottom: 12,
        }}
      >
        <h2
          style={{
            color: tokens.colors.textPrimary,
            fontSize: 18,
            fontWeight: 600,
            fontFamily: tokens.fonts.ui,
          }}
        >
          {title}
        </h2>
        <button
          onClick={onClose}
          aria-label="Close fullscreen view"
          style={{
            background: tokens.colors.surface,
            border: `1px solid ${tokens.colors.border}`,
            color: tokens.colors.textSecondary,
            borderRadius: tokens.radii.sm,
            padding: '6px 14px',
            cursor: 'pointer',
            fontSize: 13,
            fontFamily: tokens.fonts.ui,
            boxShadow: tokens.shadows.card,
          }}
        >
          ESC to close
        </button>
      </div>
      <div
        style={{
          width: '90vw',
          height: '80vh',
          background: tokens.colors.surface,
          borderRadius: tokens.radii.lg,
          border: `1px solid ${tokens.colors.border}`,
          overflow: 'hidden',
          boxShadow: tokens.shadows.modal,
        }}
      >
        {children}
      </div>
    </div>
  );
}
