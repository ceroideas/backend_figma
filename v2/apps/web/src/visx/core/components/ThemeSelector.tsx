import React, { useState, useEffect, useRef } from 'react';
import { useTheme, THEME_NAMES } from '@core/theme';
import type { ThemeName } from '@core/theme/themeTypes';

/** Display label + accent swatch for each theme */
export const THEME_META: Record<ThemeName, { label: string; swatch: string }> = {
  economist:  { label: 'Economist',  swatch: '#e3120b' },
  midnight:   { label: 'Midnight',   swatch: '#4a93b6' },
  corporate:  { label: 'Corporate',  swatch: '#1a3a5c' },
  warm:       { label: 'Warm',       swatch: '#c75b39' },
  pastel:     { label: 'Pastel',     swatch: '#9b8cc4' },
  vibrant:    { label: 'Vibrant',    swatch: '#e63946' },
  ocean:      { label: 'Ocean',      swatch: '#0077b6' },
  monochrome: { label: 'Monochrome', swatch: '#2a2a2a' },
};

/** Preview colors per theme — first 3 series colors for grid variant */
const THEME_PREVIEWS: Record<string, string[]> = {
  economist:  ['#014d64', '#01a2d9', '#6794a7'],
  midnight:   ['#4a93b6', '#3ac5f0', '#8eb4c6'],
  corporate:  ['#1a3a5c', '#4a7c9b', '#6b8fa3'],
  warm:       ['#c75b39', '#4a7c59', '#c89530'],
  pastel:     ['#9b8cc4', '#d4889a', '#7bb5d4'],
  vibrant:    ['#e63946', '#1d3557', '#f4a261'],
  ocean:      ['#0077b6', '#00b4d8', '#48cae4'],
  monochrome: ['#2a2a2a', '#5a5a5a', '#7a7a7a'],
};

const PaletteIcon = () => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="8" cy="8" r="7" />
    <circle cx="6" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="10" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
    <circle cx="10.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" />
  </svg>
);

interface ThemeSelectorProps {
  /** 'dropdown' shows a button+flyout; 'grid' shows a 2-column grid panel */
  variant?: 'dropdown' | 'grid';
  /** Called after theme change — useful for analytics */
  onThemeChange?: (name: ThemeName) => void;
}

export function ThemeSelector({ variant = 'dropdown', onThemeChange }: ThemeSelectorProps) {
  const { themeName, tokens, setTheme } = useTheme();

  const handleSelect = (name: ThemeName) => {
    setTheme(name);
    onThemeChange?.(name);
  };

  if (variant === 'grid') {
    return (
      <ThemeGrid
        tokens={tokens}
        currentTheme={themeName}
        onSelectTheme={handleSelect}
      />
    );
  }

  return (
    <ThemeDropdown
      tokens={tokens}
      currentTheme={themeName}
      onSelectTheme={handleSelect}
    />
  );
}

/* ---------- Dropdown variant ---------- */

function ThemeDropdown({
  tokens,
  currentTheme,
  onSelectTheme,
}: {
  tokens: ReturnType<typeof useTheme>['tokens'];
  currentTheme: ThemeName;
  onSelectTheme: (name: ThemeName) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const meta = THEME_META[currentTheme];

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(!open)}
        title="Change theme"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          background: 'none',
          border: `1px solid ${tokens.colors.border}`,
          borderRadius: tokens.radii.sm,
          padding: '6px 12px',
          fontSize: 12,
          fontFamily: tokens.fonts.ui,
          color: tokens.colors.textSecondary,
          cursor: 'pointer',
          transition: 'color 150ms, border-color 150ms',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = tokens.colors.textPrimary;
          e.currentTarget.style.borderColor = tokens.colors.textMuted;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = tokens.colors.textSecondary;
          e.currentTarget.style.borderColor = tokens.colors.border;
        }}
      >
        <span style={{
          width: 10, height: 10, borderRadius: '50%',
          background: meta.swatch, flexShrink: 0,
        }} />
        <PaletteIcon />
        {meta.label}
        <svg width="8" height="8" viewBox="0 0 8 8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: 2 }}>
          <path d="M1.5 3L4 5.5L6.5 3" />
        </svg>
      </button>

      {open && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          right: 0,
          background: tokens.colors.surface,
          border: `1px solid ${tokens.colors.border}`,
          borderRadius: tokens.radii.md,
          boxShadow: tokens.shadows.dropdown,
          padding: 4,
          zIndex: tokens.zIndex.dropdown,
          minWidth: 160,
        }}>
          {THEME_NAMES.map((name) => {
            const m = THEME_META[name];
            const active = name === currentTheme;
            return (
              <button
                key={name}
                onClick={() => { onSelectTheme(name); setOpen(false); }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  width: '100%',
                  background: active ? tokens.colors.surfaceAlt : 'transparent',
                  border: 'none',
                  borderRadius: tokens.radii.sm,
                  padding: '7px 10px',
                  fontSize: 12,
                  fontFamily: tokens.fonts.ui,
                  color: active ? tokens.colors.textPrimary : tokens.colors.textSecondary,
                  fontWeight: active ? 600 : 400,
                  cursor: 'pointer',
                  transition: 'background 100ms',
                  textAlign: 'left',
                }}
                onMouseEnter={(e) => {
                  if (!active) e.currentTarget.style.background = tokens.colors.surfaceHover;
                }}
                onMouseLeave={(e) => {
                  if (!active) e.currentTarget.style.background = 'transparent';
                }}
              >
                <span style={{
                  width: 10, height: 10, borderRadius: '50%',
                  background: m.swatch, flexShrink: 0,
                  border: name === 'monochrome' ? '1px solid #ccc' : 'none',
                }} />
                {m.label}
                {name === 'midnight' && (
                  <span style={{ fontSize: 10, color: tokens.colors.textMuted, marginLeft: 'auto' }}>dark</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- Grid variant (playground sidebar) ---------- */

function ThemeGrid({
  tokens,
  currentTheme,
  onSelectTheme,
}: {
  tokens: ReturnType<typeof useTheme>['tokens'];
  currentTheme: ThemeName;
  onSelectTheme: (name: ThemeName) => void;
}) {
  return (
    <div style={{ padding: 16 }}>
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          fontFamily: tokens.fonts.ui,
          color: tokens.colors.textSecondary,
          textTransform: 'uppercase',
          letterSpacing: '0.05em',
          display: 'block',
          marginBottom: 12,
        }}
      >
        Color Theme
      </span>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 8,
        }}
      >
        {THEME_NAMES.map((name) => {
          const isActive = name === currentTheme;
          const previews = THEME_PREVIEWS[name] ?? ['#666', '#999', '#ccc'];
          return (
            <button
              key={name}
              onClick={() => onSelectTheme(name)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '8px 10px',
                background: isActive ? `${tokens.colors.series.blue}10` : tokens.colors.bg,
                border: `1.5px solid ${isActive ? tokens.colors.series.blue : tokens.colors.borderLight}`,
                borderRadius: tokens.radii.md,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              <div style={{ display: 'flex', gap: 3 }}>
                {previews.map((c, i) => (
                  <span
                    key={i}
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      background: c,
                      flexShrink: 0,
                    }}
                  />
                ))}
              </div>
              <span
                style={{
                  fontSize: 11,
                  fontFamily: tokens.fonts.ui,
                  fontWeight: isActive ? 600 : 400,
                  color: isActive ? tokens.colors.series.blue : tokens.colors.textSecondary,
                  textTransform: 'capitalize',
                }}
              >
                {name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
