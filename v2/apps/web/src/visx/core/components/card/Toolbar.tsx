import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '@core/theme';
import type { ExportRow } from '../../types/chart';

interface ChartToolbarProps {
  getSvg: () => SVGSVGElement | null | Promise<SVGSVGElement | null>;
  getData: () => ExportRow[];
  title: string;
  subtitle?: string;
  chartType: string;
  onFullscreen: () => void;
  onShowData: () => void;
  onShowEmbed: () => void;
  onConfigure?: () => void;
  onToggleAnnotations?: () => void;
  hasAnnotations?: boolean;
  onDataImport?: (rows: ExportRow[]) => void;
  onAnnotateExcalidraw?: () => void;
}

interface MenuItem {
  key: string;
  label: string;
  children?: { key: string; label: string }[];
}

const chevronRight = (
  <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor" style={{ opacity: 0.5 }}>
    <path d="M3.5 2L7 5L3.5 8" stroke="currentColor" strokeWidth="1.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function ChartToolbar({
  getSvg,
  getData,
  title,
  subtitle,
  chartType,
  onFullscreen,
  onShowData,
  onShowEmbed,
  onConfigure,
  onToggleAnnotations,
  hasAnnotations,
  onDataImport,
  onAnnotateExcalidraw,
}: ChartToolbarProps) {
  const { tokens } = useTheme();
  const [open, setOpen] = useState(false);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingUploadType, setPendingUploadType] = useState<'xls' | 'json' | null>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
        setExpandedKey(null);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !pendingUploadType || !onDataImport) return;

    try {
      if (pendingUploadType === 'xls') {
        const { importXls } = await import('../../export/import/importXls');
        const rows = await importXls(file);
        onDataImport(rows);
      } else {
        const { importJson } = await import('../../export/import/importJson');
        const rows = await importJson(file);
        onDataImport(rows);
      }
    } catch (err) {
      console.error('Import failed:', err);
    }

    e.target.value = '';
    setPendingUploadType(null);
  };

  const handleAction = async (key: string) => {
    setOpen(false);
    setExpandedKey(null);
    const svg = await getSvg();
    if (!svg && ['png', 'jpeg', 'svg'].includes(key)) return;

    switch (key) {
      case 'fullscreen':
        onFullscreen();
        break;
      case 'print':
        window.print();
        break;
      case 'png': {
        const { exportPng } = await import('@core/export');
        await exportPng(svg!, title, 2, 'png', {
          title,
          subtitle,
          fontFamily: tokens.fonts.ui,
          titleColor: tokens.colors.textPrimary,
          subtitleColor: tokens.colors.textMuted,
          accentColor: tokens.colors.accent,
          backgroundColor: tokens.colors.surface,
        });
        break;
      }
      case 'jpeg': {
        const { exportPng } = await import('@core/export');
        await exportPng(svg!, title, 2, 'jpeg', {
          title,
          subtitle,
          fontFamily: tokens.fonts.ui,
          titleColor: tokens.colors.textPrimary,
          subtitleColor: tokens.colors.textMuted,
          accentColor: tokens.colors.accent,
          backgroundColor: tokens.colors.surface,
        });
        break;
      }
      case 'svg': {
        const { exportSvg } = await import('@core/export');
        exportSvg(svg!, title, {
          title,
          subtitle,
          fontFamily: tokens.fonts.ui,
          titleColor: tokens.colors.textPrimary,
          subtitleColor: tokens.colors.textMuted,
          accentColor: tokens.colors.accent,
        });
        break;
      }
      case 'csv': {
        const { exportCsv } = await import('../../export/data/exportCsv');
        exportCsv(getData(), title);
        break;
      }
      case 'xls': {
        const { exportXls } = await import('../../export/data/exportXls');
        exportXls(getData(), title);
        break;
      }
      case 'json': {
        const { exportJson } = await import('../../export/data/exportJson');
        exportJson(getData(), title);
        break;
      }
      case 'upload-xls': {
        setPendingUploadType('xls');
        fileInputRef.current?.click();
        break;
      }
      case 'upload-json': {
        setPendingUploadType('json');
        fileInputRef.current?.click();
        break;
      }
      case 'data':
        onShowData();
        break;
      case 'embed':
        onShowEmbed();
        break;
      case 'configure':
        onConfigure?.();
        break;
      case 'toggle-annotations':
        onToggleAnnotations?.();
        break;
      case 'annotate-excalidraw': {
        onAnnotateExcalidraw?.();
        break;
      }
    }
  };

  const items: (MenuItem | 'divider')[] = [
    { key: 'fullscreen', label: 'View fullscreen' },
    { key: 'print', label: 'Print chart' },
    'divider',
    {
      key: 'download',
      label: 'Download as',
      children: [
        { key: 'png', label: 'PNG image' },
        { key: 'jpeg', label: 'JPEG image' },
        { key: 'svg', label: 'SVG vector' },
        { key: 'csv', label: 'CSV data' },
        { key: 'xls', label: 'Excel spreadsheet' },
        { key: 'json', label: 'JSON data' },
      ],
    },
    ...(onDataImport
      ? [
          {
            key: 'upload',
            label: 'Upload data',
            children: [
              { key: 'upload-xls', label: 'Excel file (.xlsx)' },
              { key: 'upload-json', label: 'JSON file (.json)' },
            ],
          } as MenuItem,
        ]
      : []),
    'divider' as const,
    { key: 'data', label: 'View data table' },
    { key: 'embed', label: 'Embed chart' },
    ...(onConfigure ? [{ key: 'configure', label: 'Configure chart' }] : []),
    'divider' as const,
    ...(hasAnnotations ? [{ key: 'toggle-annotations', label: 'Toggle annotations' }] : []),
    { key: 'annotate-excalidraw', label: 'Annotate' },
  ];

  const acceptTypes =
    pendingUploadType === 'xls'
      ? '.xlsx,.xls,.xlsm'
      : '.json';

  const itemStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    padding: '7px 14px',
    background: 'none',
    border: 'none',
    color: tokens.colors.textSecondary,
    fontSize: 13,
    fontFamily: tokens.fonts.ui,
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'background 0.1s, color 0.1s',
    lineHeight: 1.3,
    gap: 12,
  };

  const dividerStyle: React.CSSProperties = {
    height: 1,
    background: tokens.colors.borderLight,
    margin: '4px 8px',
  };

  const subMenuStyle: React.CSSProperties = {
    position: 'absolute',
    top: -4,
    right: '100%',
    marginRight: 4,
    background: tokens.colors.surface,
    border: `1px solid ${tokens.colors.border}`,
    borderRadius: tokens.radii.md,
    boxShadow: tokens.shadows.dropdown,
    minWidth: 172,
    zIndex: tokens.zIndex.dropdown + 1,
    overflow: 'hidden',
    padding: '4px 0',
  };

  return (
    <div ref={menuRef} style={{ position: 'relative', flexShrink: 0 }}>
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptTypes}
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      <button
        onClick={() => {
          setOpen(!open);
          setExpandedKey(null);
        }}
        aria-label="Chart options"
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '4px 6px',
          color: tokens.colors.textMuted,
          fontSize: 16,
          lineHeight: 1,
          borderRadius: tokens.radii.sm,
          transition: 'color 0.15s, background 0.15s',
          display: 'flex',
          alignItems: 'center',
          gap: 2,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = tokens.colors.textSecondary;
          e.currentTarget.style.background = tokens.colors.surfaceHover;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = tokens.colors.textMuted;
          e.currentTarget.style.background = 'none';
        }}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="3" r="1.2" fill="currentColor" />
          <circle cx="8" cy="8" r="1.2" fill="currentColor" />
          <circle cx="8" cy="13" r="1.2" fill="currentColor" />
        </svg>
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            marginTop: 6,
            background: tokens.colors.surface,
            border: `1px solid ${tokens.colors.border}`,
            borderRadius: tokens.radii.md,
            boxShadow: tokens.shadows.dropdown,
            minWidth: 192,
            zIndex: tokens.zIndex.dropdown,
            overflow: 'visible',
            padding: '4px 0',
          }}
        >
          {items.map((item, idx) => {
            if (item === 'divider') {
              return <div key={`d${idx}`} style={dividerStyle} />;
            }

            const hasChildren = item.children && item.children.length > 0;
            const isExpanded = expandedKey === item.key;

            return (
              <div
                key={item.key}
                style={{ position: 'relative' }}
                onMouseEnter={() => hasChildren && setExpandedKey(item.key)}
                onMouseLeave={() => hasChildren && setExpandedKey(null)}
              >
                <button
                  onClick={() => {
                    if (hasChildren) {
                      setExpandedKey(isExpanded ? null : item.key);
                    } else {
                      handleAction(item.key);
                    }
                  }}
                  style={itemStyle}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = tokens.colors.surfaceHover;
                    e.currentTarget.style.color = tokens.colors.textPrimary;
                    if (!hasChildren) setExpandedKey(null);
                  }}
                  onMouseLeave={(e) => {
                    if (!hasChildren || !isExpanded) {
                      e.currentTarget.style.background = 'none';
                      e.currentTarget.style.color = tokens.colors.textSecondary;
                    }
                  }}
                >
                  <span>{item.label}</span>
                  {hasChildren && chevronRight}
                </button>

                {/* Sub-menu */}
                {hasChildren && isExpanded && (
                  <div style={subMenuStyle}>
                    {item.children!.map((child) => (
                      <button
                        key={child.key}
                        onClick={() => handleAction(child.key)}
                        style={itemStyle}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = tokens.colors.surfaceHover;
                          e.currentTarget.style.color = tokens.colors.textPrimary;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'none';
                          e.currentTarget.style.color = tokens.colors.textSecondary;
                        }}
                      >
                        {child.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
