import React from 'react';
import { useTheme } from '@core/theme';

interface ToggleControlProps {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export function ToggleControl({ label, value, onChange }: ToggleControlProps) {
  const { tokens } = useTheme();
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '6px 0',
      }}
    >
      <label
        style={{
          fontSize: 12,
          color: tokens.colors.textSecondary,
          fontFamily: tokens.fonts.ui,
        }}
      >
        {label}
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span
          style={{
            fontSize: 10,
            fontFamily: tokens.fonts.ui,
            color: !value ? tokens.colors.textSecondary : tokens.colors.textMuted,
            fontWeight: !value ? 600 : 400,
            transition: 'color 0.15s',
          }}
        >
          Off
        </span>
        <button
          onClick={() => onChange(!value)}
          style={{
            width: 40,
            height: 22,
            borderRadius: 11,
            border: 'none',
            background: value ? tokens.colors.series.blue : tokens.colors.border,
            cursor: 'pointer',
            position: 'relative',
            transition: 'background 0.15s',
            padding: 0,
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: 2,
              left: value ? 20 : 2,
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: '#fff',
              transition: 'left 0.15s',
              boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            }}
          />
        </button>
        <span
          style={{
            fontSize: 10,
            fontFamily: tokens.fonts.ui,
            color: value ? tokens.colors.textSecondary : tokens.colors.textMuted,
            fontWeight: value ? 600 : 400,
            transition: 'color 0.15s',
          }}
        >
          On
        </span>
      </div>
    </div>
  );
}
