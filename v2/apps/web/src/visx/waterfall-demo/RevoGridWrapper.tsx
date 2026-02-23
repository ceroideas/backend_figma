import React, { useEffect, useRef, useState } from 'react';
import type { ThemeTokens } from '@core/theme/themeTypes';

interface RevoGridWrapperProps {
  columns: any[];
  source: any[];
  theme?: string;
  rowSize?: number;
  filter?: boolean;
  resize?: boolean;
  readonly?: boolean;
  rowHeaders?: boolean;
  columnTypes?: Record<string, any>;
  themeTokens?: ThemeTokens;
  onRowClick?: (row: any, rowIndex: number) => void;
  selectedRowIndex?: number | null;
}

export function RevoGridWrapper({
  columns,
  source,
  theme = 'compact',
  rowSize = 32,
  filter = true,
  resize = true,
  readonly = true,
  rowHeaders = false,
  columnTypes,
  themeTokens,
  onRowClick,
  selectedRowIndex,
}: RevoGridWrapperProps) {
  const ref = useRef<HTMLElement | null>(null);
  const styleRef = useRef<HTMLStyleElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { defineCustomElements } = await import(
          '@revolist/revogrid/loader'
        ).catch(() => {
          console.warn('RevoGrid not installed — table will not render');
          return { defineCustomElements: () => {} };
        });
        defineCustomElements();
        requestAnimationFrame(() => {
          if (!cancelled) setReady(true);
        });
      } catch {
        console.warn('RevoGrid failed to initialize');
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !ready) return;

    (el as any).columns = columns;
    (el as any).source = source;
    (el as any).theme = theme;
    (el as any).rowSize = rowSize;
    (el as any).filter = filter;
    (el as any).resize = resize;
    (el as any).readonly = readonly;
    (el as any).rowHeaders = rowHeaders;
    (el as any).hideAttribution = true;

    if (columnTypes) (el as any).columnTypes = columnTypes;
  }, [ready, columns, source, theme, rowSize, filter, resize, readonly, rowHeaders, columnTypes]);

  // Row click handler
  useEffect(() => {
    const el = ref.current;
    if (!el || !ready || !onRowClick) return;

    const handler = (e: any) => {
      const detail = e.detail;
      if (detail?.model != null) {
        const rowIdx = typeof detail.rowIndex === 'number' ? detail.rowIndex : (detail.itemIndex ?? -1);
        onRowClick(detail.model, rowIdx);
      }
    };
    el.addEventListener('beforecellfocus', handler);
    return () => el.removeEventListener('beforecellfocus', handler);
  }, [ready, onRowClick]);

  // Inject themed CSS custom properties
  useEffect(() => {
    if (!themeTokens) return;

    const id = 'revogrid-theme-vars';
    let style = document.getElementById(id) as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement('style');
      style.id = id;
      document.head.appendChild(style);
    }
    styleRef.current = style;

    style.textContent = `
      revo-grid {
        --rgHeaderBg: ${themeTokens.colors.surfaceAlt};
        --rgHeaderColor: ${themeTokens.colors.textMuted};
        --rgCellBg: ${themeTokens.colors.surface};
        --rgCellColor: ${themeTokens.colors.textPrimary};
        --rgBorderColor: ${themeTokens.colors.borderLight};
        --rgFontFamily: ${themeTokens.fonts.ui};
        --rgFontSize: 12px;
        --rgSelectionBorder: ${themeTokens.colors.series.teal};
      }
      revo-grid .header-rgRow {
        background: ${themeTokens.colors.surfaceAlt} !important;
        color: ${themeTokens.colors.textMuted} !important;
        font-family: ${themeTokens.fonts.ui} !important;
        font-size: 10px !important;
        font-weight: 600 !important;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        border-bottom: 1px solid ${themeTokens.colors.border} !important;
      }
      revo-grid .rgCell {
        font-family: ${themeTokens.fonts.ui} !important;
        color: ${themeTokens.colors.textPrimary} !important;
        font-size: 12px !important;
        border-color: ${themeTokens.colors.borderLight} !important;
      }
      revo-grid .rgRow .rgCell {
        border-bottom: 1px solid ${themeTokens.colors.borderLight} !important;
      }
      revo-grid .rgRow:hover .rgCell {
        background: ${themeTokens.colors.surfaceHover} !important;
      }
      revo-grid .rgHeaderCell {
        border-color: ${themeTokens.colors.borderLight} !important;
      }
      revo-grid .rgRow {
        cursor: pointer;
      }
      revo-grid .rgRow .rgCell[data-selected-row] {
        background: ${themeTokens.colors.surfaceHover} !important;
      }
    `;

    return () => {
      if (styleRef.current) {
        styleRef.current.textContent = '';
      }
    };
  }, [themeTokens]);

  const loadingColor = themeTokens?.colors.textMuted ?? '#888';

  if (!ready) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: loadingColor, fontSize: 12, fontFamily: themeTokens?.fonts.ui }}>
        <svg style={{ animation: 'spin 1s linear infinite', width: 16, height: 16, marginRight: 6 }} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity={0.25} />
          <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" opacity={0.75} />
        </svg>
        Loading table...
      </div>
    );
  }

  return (
    // @ts-expect-error — revo-grid is a web component
    <revo-grid ref={ref} style={{ width: '100%', height: '100%' }} />
  );
}
