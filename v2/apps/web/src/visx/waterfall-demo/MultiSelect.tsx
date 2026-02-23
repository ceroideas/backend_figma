import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '@core/theme';
import { withAlpha } from '@core/theme/tokens';

interface MultiSelectProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  icon?: React.ReactNode;
}

export function MultiSelect({ label, options, selected, onChange, icon }: MultiSelectProps) {
  const { tokens } = useTheme();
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

  const allSelected = selected.length === 0;
  const displayLabel = allSelected
    ? `All ${label}`
    : selected.length === 1
      ? selected[0]
      : `${selected.length} selected`;

  const toggleOption = (opt: string) => {
    if (selected.includes(opt)) {
      onChange(selected.filter(s => s !== opt));
    } else {
      onChange([...selected, opt]);
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          paddingLeft: icon ? 28 : 10,
          paddingRight: 28,
          paddingTop: 6,
          paddingBottom: 6,
          fontSize: 12,
          fontFamily: tokens.fonts.ui,
          borderRadius: 0,
          border: `1px solid ${tokens.colors.border}`,
          background: tokens.colors.surface,
          color: tokens.colors.textSecondary,
          cursor: 'pointer',
          outline: 'none',
          position: 'relative',
          whiteSpace: 'nowrap',
          transition: 'border-color 150ms',
        }}
      >
        {icon && (
          <span style={{
            position: 'absolute',
            left: 8,
            top: '50%',
            transform: 'translateY(-50%)',
            color: tokens.colors.textMuted,
            pointerEvents: 'none',
            display: 'flex',
          }}>
            {icon}
          </span>
        )}
        {displayLabel}
        {!allSelected && (
          <span style={{
            background: withAlpha(tokens.colors.series.teal, 0.15),
            color: tokens.colors.series.teal,
            fontSize: 10,
            fontWeight: 700,
            padding: '1px 5px',
            borderRadius: 8,
            marginLeft: 2,
          }}>
            {selected.length}
          </span>
        )}
        <svg
          width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{
            position: 'absolute',
            right: 8,
            top: '50%',
            transform: `translateY(-50%) ${open ? 'rotate(180deg)' : ''}`,
            transition: 'transform 150ms',
            color: tokens.colors.textMuted,
          }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: 0,
          minWidth: '100%',
          width: 'max-content',
          background: tokens.colors.surface,
          border: `1px solid ${tokens.colors.border}`,
          borderRadius: 0,
          boxShadow: tokens.shadows.dropdown,
          padding: 4,
          zIndex: tokens.zIndex.dropdown,
          maxHeight: 280,
          overflowY: 'auto',
        }}>
          {/* Select All / Clear actions */}
          <div style={{
            display: 'flex',
            gap: 8,
            padding: '4px 8px 6px',
            borderBottom: `1px solid ${tokens.colors.borderLight}`,
            marginBottom: 4,
          }}>
            <button
              onClick={() => onChange([])}
              style={{
                background: 'none',
                border: 'none',
                fontSize: 10,
                fontWeight: 600,
                color: allSelected ? tokens.colors.textMuted : tokens.colors.series.teal,
                cursor: allSelected ? 'default' : 'pointer',
                padding: 0,
                fontFamily: tokens.fonts.ui,
              }}
            >
              Select All
            </button>
            <span style={{ color: tokens.colors.borderLight }}>|</span>
            <button
              onClick={() => onChange([...options])}
              style={{
                background: 'none',
                border: 'none',
                fontSize: 10,
                fontWeight: 600,
                color: selected.length === options.length ? tokens.colors.textMuted : tokens.colors.series.teal,
                cursor: selected.length === options.length ? 'default' : 'pointer',
                padding: 0,
                fontFamily: tokens.fonts.ui,
              }}
            >
              Only Selected
            </button>
          </div>

          {/* Options */}
          {options.map(opt => {
            const checked = allSelected || selected.includes(opt);
            return (
              <label
                key={opt}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '5px 8px',
                  borderRadius: 0,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontFamily: tokens.fonts.ui,
                  color: tokens.colors.textPrimary,
                  transition: 'background 100ms',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = tokens.colors.surfaceHover; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
              >
                <span style={{
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  border: `1.5px solid ${checked ? tokens.colors.series.teal : tokens.colors.textMuted}`,
                  background: checked ? tokens.colors.series.teal : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'all 150ms',
                }}>
                  {checked && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleOption(opt)}
                  style={{ display: 'none' }}
                />
                {opt}
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
