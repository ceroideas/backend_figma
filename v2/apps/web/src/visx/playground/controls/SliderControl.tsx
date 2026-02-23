import React, { useId, useEffect } from 'react';
import { useTheme } from '@core/theme';

interface SliderControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

const SLIDER_STYLE_ID = 'playground-slider-styles';

function ensureSliderStyles(accentColor: string, trackBg: string) {
  if (typeof document === 'undefined') return;
  if (document.getElementById(SLIDER_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = SLIDER_STYLE_ID;
  style.textContent = `
    .pg-slider { -webkit-appearance: none; appearance: none; width: 100%; height: 6px; border-radius: 3px; outline: none; cursor: pointer; }
    .pg-slider::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 50%; background: ${accentColor}; border: 2px solid #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.2); cursor: pointer; margin-top: -4px; }
    .pg-slider::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: ${accentColor}; border: 2px solid #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.2); cursor: pointer; }
    .pg-slider::-webkit-slider-runnable-track { height: 6px; border-radius: 3px; }
    .pg-slider::-moz-range-track { height: 6px; border-radius: 3px; background: ${trackBg}; }
  `;
  document.head.appendChild(style);
}

export function SliderControl({ label, value, min, max, step, onChange }: SliderControlProps) {
  const { tokens } = useTheme();
  const id = useId();
  const fillPct = ((value - min) / (max - min)) * 100;

  useEffect(() => {
    ensureSliderStyles(tokens.colors.series.blue, tokens.colors.borderLight);
  }, [tokens.colors.series.blue, tokens.colors.borderLight]);

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    if (raw === '' || raw === '-') return;
    let num = Number(raw);
    if (isNaN(num)) return;
    num = Math.min(max, Math.max(min, num));
    // Snap to step
    num = Math.round(num / step) * step;
    onChange(num);
  };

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
          htmlFor={id}
          style={{
            fontSize: 12,
            color: tokens.colors.textSecondary,
            fontFamily: tokens.fonts.ui,
          }}
        >
          {label}
        </label>
        <input
          type="number"
          value={step < 1 ? value.toFixed(2) : value}
          min={min}
          max={max}
          step={step}
          onChange={handleNumberChange}
          style={{
            width: 52,
            fontSize: 11,
            color: tokens.colors.textPrimary,
            fontFamily: tokens.fonts.mono,
            textAlign: 'right',
            background: tokens.colors.bg,
            border: `1px solid ${tokens.colors.borderLight}`,
            borderRadius: tokens.radii.sm,
            padding: '2px 4px',
            outline: 'none',
          }}
        />
      </div>
      <input
        id={id}
        type="range"
        className="pg-slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, ${tokens.colors.series.blue} 0%, ${tokens.colors.series.blue} ${fillPct}%, ${tokens.colors.borderLight} ${fillPct}%, ${tokens.colors.borderLight} 100%)`,
        }}
      />
    </div>
  );
}
