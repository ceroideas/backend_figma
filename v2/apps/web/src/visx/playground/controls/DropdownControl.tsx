import React from 'react';
import { useTheme } from '@core/theme';

interface DropdownControlProps {
  label: string;
  value: string;
  options: { label: string; value: string }[];
  onChange: (value: string) => void;
}

export function DropdownControl({ label, value, options, onChange }: DropdownControlProps) {
  const { tokens } = useTheme();
  const useSegmented = options.length <= 4;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '6px 0',
        gap: 8,
      }}
    >
      <label
        style={{
          fontSize: 12,
          color: tokens.colors.textSecondary,
          fontFamily: tokens.fonts.ui,
          flexShrink: 0,
        }}
      >
        {label}
      </label>
      {useSegmented ? (
        <div
          style={{
            display: 'flex',
            background: tokens.colors.bg,
            borderRadius: tokens.radii.md,
            border: `1px solid ${tokens.colors.borderLight}`,
            padding: 2,
            gap: 2,
          }}
        >
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onChange(opt.value)}
              style={{
                fontSize: 10,
                fontFamily: tokens.fonts.ui,
                fontWeight: value === opt.value ? 600 : 400,
                color: value === opt.value ? tokens.colors.textPrimary : tokens.colors.textMuted,
                background: value === opt.value ? tokens.colors.surface : 'transparent',
                border: 'none',
                borderRadius: tokens.radii.sm,
                padding: '3px 8px',
                cursor: 'pointer',
                transition: 'all 0.15s',
                boxShadow: value === opt.value ? tokens.shadows.card : 'none',
                whiteSpace: 'nowrap',
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      ) : (
        <div style={{ position: 'relative' }}>
          <select
            value={value}
            onChange={(e) => onChange(e.target.value)}
            style={{
              fontSize: 11,
              fontFamily: tokens.fonts.ui,
              color: tokens.colors.textPrimary,
              background: tokens.colors.surface,
              border: `1px solid ${tokens.colors.border}`,
              borderRadius: 4,
              padding: '3px 24px 3px 8px',
              cursor: 'pointer',
              outline: 'none',
              appearance: 'none',
            }}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {/* Custom chevron */}
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            style={{
              position: 'absolute',
              right: 8,
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
            }}
          >
            <path
              d="M2 3.5L5 6.5L8 3.5"
              stroke={tokens.colors.textMuted}
              fill="none"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
