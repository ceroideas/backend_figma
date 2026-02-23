import React, { useState } from 'react';
import { useTheme } from '@core/theme';

interface ControlGroupProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export function ControlGroup({ title, children, defaultOpen = true }: ControlGroupProps) {
  const { tokens } = useTheme();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div style={{ borderBottom: `1px solid ${tokens.colors.borderLight}` }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          padding: '10px 16px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontSize: 11,
          fontWeight: 600,
          fontFamily: tokens.fonts.ui,
          color: tokens.colors.textPrimary,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
        }}
      >
        {title}
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          style={{
            transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.15s',
          }}
        >
          <path d="M3 5L6 8L9 5" stroke={tokens.colors.textMuted} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <div style={{ padding: '0 16px 12px' }}>
          {children}
        </div>
      )}
    </div>
  );
}
