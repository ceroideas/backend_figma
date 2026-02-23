import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '@core/theme';
import type { AccountPlanData, AccountProfile } from './types';
import type { PptxTemplate } from './export/exportPptx';

interface ExportDropdownProps {
  plan: AccountPlanData;
  profile?: AccountProfile;
}

const TEMPLATES: { key: PptxTemplate; label: string; desc: string }[] = [
  { key: 'strategic', label: 'Strategic Analysis', desc: 'Internal deck with all sections' },
  { key: 'client', label: 'Client Presentation', desc: 'Customer-facing strategy overview' },
  { key: 'onepager', label: 'One Pager', desc: 'Single-slide summary' },
];

export function ExportDropdown({ plan, profile }: ExportDropdownProps) {
  const { tokens, themeName } = useTheme();
  const [open, setOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Click outside to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const handleExport = async (template: PptxTemplate) => {
    setOpen(false);
    setGenerating(true);
    try {
      const { generateAccountPlanPptx } = await import('./export/exportPptx');
      await generateAccountPlanPptx(plan, profile, template, tokens, themeName);
    } catch (err) {
      console.error('PPTX export failed:', err);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={generating}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          padding: '4px 10px',
          fontSize: 11,
          fontWeight: 500,
          border: `1px solid ${tokens.colors.border}`,
          background: tokens.colors.surface,
          color: generating ? tokens.colors.textMuted : tokens.colors.textSecondary,
          cursor: generating ? 'wait' : 'pointer',
          fontFamily: tokens.fonts.ui,
        }}
      >
        {generating ? (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: 'spin 1s linear infinite' }}>
            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
          </svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
        )}
        {generating ? 'Generating...' : 'Export'}
        {!generating && (
          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9" />
          </svg>
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: 4,
            background: tokens.colors.surface,
            border: `1px solid ${tokens.colors.border}`,
            boxShadow: tokens.shadows.dropdown,
            zIndex: tokens.zIndex.dropdown,
            minWidth: 220,
            fontFamily: tokens.fonts.ui,
          }}
        >
          {TEMPLATES.map((t) => (
            <button
              key={t.key}
              onClick={() => handleExport(t.key)}
              style={{
                display: 'block',
                width: '100%',
                padding: '8px 12px',
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                textAlign: 'left',
                fontFamily: tokens.fonts.ui,
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = tokens.colors.surfaceHover;
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: tokens.colors.textPrimary }}>
                {t.label}
              </div>
              <div style={{ fontSize: 9, color: tokens.colors.textMuted, marginTop: 2 }}>
                {t.desc}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Inline keyframe for spinner */}
      {generating && (
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      )}
    </div>
  );
}
