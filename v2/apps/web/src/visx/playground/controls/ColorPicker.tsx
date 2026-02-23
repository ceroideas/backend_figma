import React, { useRef } from 'react';
import { useTheme } from '@core/theme';

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  const { tokens } = useTheme();
  const inputRef = useRef<HTMLInputElement>(null);

  const swatches = Object.values(tokens.colors.series);

  return (
    <div style={{ padding: '6px 0' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 6,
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
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              fontSize: 11,
              color: tokens.colors.textMuted,
              fontFamily: tokens.fonts.mono,
            }}
          >
            {value}
          </span>
          <button
            onClick={() => inputRef.current?.click()}
            style={{
              width: 24,
              height: 24,
              borderRadius: 4,
              border: `1px solid ${tokens.colors.border}`,
              background: value,
              cursor: 'pointer',
              padding: 0,
              position: 'relative',
            }}
          >
            <input
              ref={inputRef}
              type="color"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              style={{
                position: 'absolute',
                inset: 0,
                opacity: 0,
                cursor: 'pointer',
                width: '100%',
                height: '100%',
              }}
            />
          </button>
        </div>
      </div>
      {/* Preset swatches */}
      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
        {swatches.map((color) => (
          <button
            key={color}
            onClick={() => onChange(color)}
            title={color}
            style={{
              width: 18,
              height: 18,
              borderRadius: 3,
              border: value === color
                ? `2px solid ${tokens.colors.textPrimary}`
                : `1px solid ${tokens.colors.borderLight}`,
              background: color,
              cursor: 'pointer',
              padding: 0,
              transition: 'border 0.1s',
            }}
          />
        ))}
      </div>
    </div>
  );
}
