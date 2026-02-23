import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { ParentSize } from '@visx/responsive';
import { ThemeProvider, useTheme, THEME_NAMES } from '@core/theme';
import type { ThemeName } from '@core/theme/themeTypes';
import { getChartById } from '@core/registry';
import { getSchema } from './schemas';
import { unflattenOverrides } from './utils/deepMerge';
import { ControlSection } from './controls/ControlSection';
import { IconButton } from './controls/IconButton';
import { exportPng } from '@core/export';
import { exportSvg } from '@core/export';
import type { OverrideMap } from './playground.types';
import type { ExportRow } from '@core/types/chart';

// Lazy-load all chart source files as raw strings
const _glob = (import.meta as any).glob as ((...args: any[]) => Record<string, any>) | undefined;
const sourceModules = (typeof _glob === 'function'
  ? _glob('../charts/**/*.{tsx,styles.ts,data.ts,motion.ts,meta.ts}', { query: '?raw', import: 'default' })
  : {}) as Record<string, () => Promise<string>>;

type Tab = 'styles' | 'motion' | 'theme' | 'data' | 'code';

/** Preview colors per theme — first 3 series colors for the dot preview */
const THEME_PREVIEWS: Record<string, string[]> = {
  economist: ['#014d64', '#01a2d9', '#6794a7'],
  midnight: ['#4a93b6', '#3ac5f0', '#8eb4c6'],
  corporate: ['#1a3a5c', '#4a7c9b', '#6b8fa3'],
  warm: ['#c75b39', '#4a7c59', '#c89530'],
  pastel: ['#9b8cc4', '#d4889a', '#7bb5d4'],
  vibrant: ['#e63946', '#1d3557', '#f4a261'],
  ocean: ['#0077b6', '#00b4d8', '#48cae4'],
  monochrome: ['#2a2a2a', '#5a5a5a', '#7a7a7a'],
};

/* ── SVG Icons (inline, no deps) ── */

const ReplayIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M2 8a6 6 0 0 1 10.2-4.3L11 5h4V1l-1.6 1.6A7.5 7.5 0 1 0 15.5 8h-1.5A6 6 0 0 1 2 8z" fill="currentColor" />
  </svg>
);

const ResetIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M13 3L3 13M3 3l10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const DownloadIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 2v8m0 0l-3-3m3 3l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 12v1.5h10V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const AnnotateIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M11.5 2.5l2 2L5 13H3v-2l8.5-8.5z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const BackIcon = (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M9 3L5 7L9 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ResizeHandleIcon = (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ opacity: 0.4 }}>
    <path d="M10 2L2 10M10 6L6 10M10 10L10 10" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
  </svg>
);


function PlaygroundPageInner({ chartId }: { chartId: string }) {
  const { tokens, themeName, setTheme } = useTheme();
  const entry = getChartById(chartId);
  const [activeTab, setActiveTab] = useState<Tab>('styles');
  const [styleOverrides, setStyleOverrides] = useState<OverrideMap>({});
  const [motionOverrideState, setMotionOverrideState] = useState<OverrideMap>({});
  const [animateKey, setAnimateKey] = useState(0);
  const [importedData, setImportedData] = useState<ExportRow[] | null>(null);
  const [showDownload, setShowDownload] = useState(false);

  // Card dimensions for resizable preview
  const [cardSize, setCardSize] = useState({ width: 600, height: 400 });

  // Draggable split
  const [splitPct, setSplitPct] = useState(62);
  const containerRef = useRef<HTMLDivElement>(null);

  // Source code state
  const [sourceFiles, setSourceFiles] = useState<Record<string, string>>({});
  const [activeFile, setActiveFile] = useState('tsx');
  const [sourceLoading, setSourceLoading] = useState(true);

  // Data editor state
  const [dataJson, setDataJson] = useState('');
  const [dataError, setDataError] = useState<string | null>(null);
  const [dataValid, setDataValid] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const chartAreaRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const schema = getSchema(chartId);

  // Get style defaults for ControlSection
  const styleDefaults = useMemo(() => {
    if (!entry) return {};
    try {
      // Try to import the chart's default styles
      const styleMods = (typeof _glob === 'function'
        ? _glob('../charts/**/*.styles.ts', { eager: true })
        : {}) as Record<string, Record<string, unknown>>;
      for (const [path, mod] of Object.entries(styleMods)) {
        if (path.includes(`/${entry.folderName}/`)) {
          // Find the first exported object (e.g. areaStyles, barStyles)
          for (const val of Object.values(mod)) {
            if (typeof val === 'object' && val !== null) return val as Record<string, unknown>;
          }
        }
      }
    } catch { /* */ }
    return {};
  }, [entry]);

  // Load source files for this chart
  useEffect(() => {
    if (!entry) return;
    const folder = entry.folderName;
    const files: Record<string, string> = {};
    const promises: Promise<void>[] = [];

    for (const [path, loader] of Object.entries(sourceModules)) {
      if (path.includes(`/${folder}/`)) {
        const filename = path.split('/').pop() ?? '';
        let key = 'tsx';
        if (filename.endsWith('.styles.ts')) key = 'styles';
        else if (filename.endsWith('.data.ts')) key = 'data';
        else if (filename.endsWith('.motion.ts')) key = 'motion';
        else if (filename.endsWith('.meta.ts')) key = 'meta';
        else if (filename.endsWith('.tsx')) key = 'tsx';
        else continue;

        promises.push(
          loader().then((content) => {
            files[key] = content;
          }).catch(() => {}),
        );
      }
    }

    Promise.all(promises).then(() => {
      setSourceFiles(files);
      setSourceLoading(false);
    });
  }, [entry]);

  // Initialize data JSON from chart's getData
  useEffect(() => {
    if (!entry) return;
    try {
      const rows = entry.meta.getData();
      setDataJson(JSON.stringify(rows, null, 2));
    } catch {
      setDataJson('[]');
    }
  }, [entry]);

  // Close download dropdown on click outside
  useEffect(() => {
    if (!showDownload) return;
    const handler = () => setShowDownload(false);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [showDownload]);

  const nestedOverrides = useMemo(
    () => (Object.keys(styleOverrides).length > 0 ? unflattenOverrides(styleOverrides) : undefined),
    [styleOverrides],
  );

  // Build motionOverrides from schema.buildVariants + motion control state
  const motionOverrides = useMemo(() => {
    if (Object.keys(motionOverrideState).length === 0) return undefined;
    const params: Record<string, number | string> = {};
    for (const [k, v] of Object.entries(motionOverrideState)) {
      const key = k.startsWith('motion.') ? k.slice(7) : k;
      params[key] = v as number | string;
    }
    const built = schema.buildVariants(params);
    return { ...params, ...built };
  }, [motionOverrideState, schema]);

  const handleOverride = useCallback((key: string, value: string | number | boolean) => {
    if (key.startsWith('motion.')) {
      setMotionOverrideState((prev) => ({ ...prev, [key]: value }));
      setAnimateKey((k) => k + 1);
    } else {
      setStyleOverrides((prev) => ({ ...prev, [key]: value }));
    }
  }, []);

  const handleReplay = useCallback(() => setAnimateKey((k) => k + 1), []);

  const handleReset = useCallback(() => {
    setStyleOverrides({});
    setMotionOverrideState({});
    setImportedData(null);
    setDataValid(false);
    setDataError(null);
    if (entry) {
      try {
        setDataJson(JSON.stringify(entry.meta.getData(), null, 2));
      } catch { /* */ }
    }
  }, [entry]);

  // Data validation with debounce
  const handleDataChange = useCallback((text: string) => {
    setDataJson(text);
    setDataError(null);
    setDataValid(false);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      try {
        const parsed = JSON.parse(text);
        if (!Array.isArray(parsed) || parsed.length === 0) {
          setDataError('Data must be a non-empty array');
          return;
        }
        if (typeof parsed[0] !== 'object' || parsed[0] === null) {
          setDataError('Array must contain row objects');
          return;
        }
        setImportedData(parsed as ExportRow[]);
        setDataValid(true);
        setDataError(null);
        setAnimateKey((k) => k + 1);
      } catch (e) {
        setDataError(`Invalid JSON: ${(e as Error).message}`);
      }
    }, 500);
  }, []);

  const handleResetData = useCallback(() => {
    setImportedData(null);
    setDataValid(false);
    setDataError(null);
    if (entry) {
      try {
        setDataJson(JSON.stringify(entry.meta.getData(), null, 2));
      } catch { /* */ }
    }
    setAnimateKey((k) => k + 1);
  }, [entry]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = reader.result as string;
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          const json = JSON.stringify(parsed, null, 2);
          setDataJson(json);
          setDataError(null);
          handleDataChange(json);
        } else if (file.name.endsWith('.csv')) {
          const lines = text.trim().split('\n');
          if (lines.length < 2) return;
          const headers = lines[0].split(',').map((h) => h.trim());
          const rows = lines.slice(1).map((line) => {
            const values = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
            const row: ExportRow = {};
            headers.forEach((h, i) => {
              const num = Number(values[i]);
              row[h] = isNaN(num) ? values[i] : num;
            });
            return row;
          });
          const json = JSON.stringify(rows, null, 2);
          setDataJson(json);
          setDataError(null);
          handleDataChange(json);
        }
      } catch (err) {
        setDataError(`Import failed: ${(err as Error).message}`);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }, [handleDataChange]);

  // Export helpers
  const getSvg = useCallback((): SVGSVGElement | null => {
    return chartAreaRef.current?.querySelector('svg') ?? null;
  }, []);

  const handleExport = useCallback(async (format: 'png' | 'jpeg' | 'svg') => {
    const svg = getSvg();
    if (!svg) return;
    const filename = `${entry?.meta.title ?? chartId}`.replace(/\s+/g, '-').toLowerCase();
    if (format === 'svg') {
      exportSvg(svg, filename);
    } else {
      await exportPng(svg, filename, 2, format);
    }
    setShowDownload(false);
  }, [getSvg, entry, chartId]);

  const handleAnnotate = useCallback(async () => {
    const svg = getSvg();
    if (!svg) return;
    const { captureSvgForAnnotation } = await import('../lib/captureSvgForAnnotation');
    await captureSvgForAnnotation(svg, chartId, {
      title: entry?.meta.title,
      subtitle: entry?.meta.subtitle,
      accentColor: tokens.colors.accent,
      fontFamily: tokens.fonts.ui,
      titleColor: tokens.colors.textPrimary,
      subtitleColor: tokens.colors.textMuted,
      bgColor: tokens.colors.surface,
    });
    window.location.href = `/annotate/${chartId}`;
  }, [chartId, getSvg, entry, tokens]);

  // Card resize via corner drag
  const handleCardResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = cardSize.width;
    const startH = cardSize.height;

    const onMove = (ev: MouseEvent) => {
      setCardSize({
        width: Math.max(280, startW + (ev.clientX - startX)),
        height: Math.max(200, startH + (ev.clientY - startY)),
      });
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, [cardSize]);

  // Split divider drag
  const handleSplitDrag = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    const onMove = (ev: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setSplitPct(Math.min(80, Math.max(35, pct)));
    };
    const onUp = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, []);

  if (!entry) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: tokens.colors.textMuted }}>
        <h2>Chart "{chartId}" not found</h2>
        <a href="/" style={{ color: tokens.colors.series.blue, marginTop: 16, display: 'inline-block' }}>
          Back to showcase
        </a>
      </div>
    );
  }

  const { Component, meta } = entry;

  const tabs: { key: Tab; label: string }[] = [
    { key: 'styles', label: 'Styles' },
    { key: 'motion', label: 'Motion' },
    { key: 'theme', label: 'Theme' },
    { key: 'data', label: 'Data' },
    { key: 'code', label: 'Code' },
  ];

  const fileKeys = Object.keys(sourceFiles).sort((a, b) => {
    const order = ['tsx', 'styles', 'data', 'motion', 'meta'];
    return order.indexOf(a) - order.indexOf(b);
  });

  const fileLabels: Record<string, string> = {
    tsx: 'Component',
    styles: 'Styles',
    data: 'Data',
    motion: 'Motion',
    meta: 'Meta',
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: tokens.colors.bg }}>
      {/* Top bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '6px 16px',
          background: tokens.colors.surface,
          borderBottom: `1px solid ${tokens.colors.borderLight}`,
          flexShrink: 0,
        }}
      >
        <a
          href="/"
          style={{
            color: tokens.colors.textMuted,
            textDecoration: 'none',
            fontSize: 13,
            fontFamily: tokens.fonts.ui,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          {BackIcon}
          Showcase
        </a>
        <div style={{ width: 1, height: 16, background: tokens.colors.borderLight }} />
        <h1
          style={{
            fontSize: 14,
            fontWeight: 600,
            fontFamily: tokens.fonts.ui,
            color: tokens.colors.textPrimary,
            margin: 0,
            flex: 1,
          }}
        >
          {meta.title}
        </h1>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <IconButton icon={AnnotateIcon} tooltip="Annotate" onClick={handleAnnotate} />
          <IconButton icon={ReplayIcon} tooltip="Replay animation" onClick={handleReplay} />
          <IconButton
            icon={ResetIcon}
            tooltip="Reset all"
            onClick={handleReset}
            hoverColor={tokens.colors.negative}
          />
          {/* Download dropdown */}
          <div
            style={{ position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <IconButton
              icon={DownloadIcon}
              tooltip="Download"
              onClick={() => setShowDownload((v) => !v)}
            />
            {showDownload && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: 4,
                  background: tokens.colors.surface,
                  border: `1px solid ${tokens.colors.border}`,
                  borderRadius: tokens.radii.md,
                  boxShadow: tokens.shadows.dropdown,
                  padding: 4,
                  zIndex: 20,
                  minWidth: 100,
                }}
              >
                {(['png', 'jpeg', 'svg'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => handleExport(fmt)}
                    style={{
                      display: 'block',
                      width: '100%',
                      padding: '6px 12px',
                      background: 'none',
                      border: 'none',
                      borderRadius: tokens.radii.sm,
                      cursor: 'pointer',
                      fontSize: 12,
                      fontFamily: tokens.fonts.ui,
                      color: tokens.colors.textPrimary,
                      textAlign: 'left',
                    }}
                    onMouseEnter={(e) => {
                      (e.target as HTMLElement).style.background = tokens.colors.surfaceHover;
                    }}
                    onMouseLeave={(e) => {
                      (e.target as HTMLElement).style.background = 'none';
                    }}
                  >
                    {fmt.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main content: chart + sidebar with draggable split */}
      <div ref={containerRef} style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Chart preview with dot-grid background */}
        <div
          style={{
            flex: `0 0 ${splitPct}%`,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Subtitle */}
          {meta.subtitle && (
            <div style={{
              padding: '6px 20px 0',
              flexShrink: 0,
              background: tokens.colors.bg,
            }}>
              <p style={{
                fontSize: 12,
                color: tokens.colors.textMuted,
                fontFamily: tokens.fonts.ui,
                lineHeight: 1.4,
                margin: 0,
              }}>
                {meta.subtitle}
              </p>
            </div>
          )}
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 32,
              background: tokens.colors.bg,
              backgroundImage: `radial-gradient(${tokens.colors.border} 1px, transparent 1px)`,
              backgroundSize: '20px 20px',
              overflow: 'hidden',
            }}
          >
            {/* Chart card */}
            <div
              ref={chartAreaRef}
              style={{
                width: cardSize.width,
                height: cardSize.height,
                background: tokens.colors.surface,
                borderRadius: tokens.radii.lg,
                border: `1px solid ${tokens.colors.borderLight}`,
                boxShadow: tokens.shadows.card,
                overflow: 'hidden',
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Accent bar */}
              <div
                style={{
                  height: 3,
                  background: tokens.colors.accent,
                  flexShrink: 0,
                }}
              />
              {/* Title + subtitle — matches ChartShell spacing */}
              <div style={{ padding: '10px 12px 0', flexShrink: 0 }}>
                <h3
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    color: tokens.colors.textPrimary,
                    fontFamily: tokens.fonts.ui,
                    lineHeight: 1.2,
                    letterSpacing: '-0.015em',
                    margin: 0,
                  }}
                >
                  {meta.title}
                </h3>
                {meta.subtitle && (
                  <p
                    style={{
                      fontSize: 13,
                      color: tokens.colors.textMuted,
                      fontFamily: tokens.fonts.ui,
                      marginTop: 2,
                      lineHeight: 1.4,
                      margin: '2px 0 0',
                    }}
                  >
                    {meta.subtitle}
                  </p>
                )}
              </div>
              {/* Chart area */}
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <ParentSize debounceTime={50}>
                  {({ width, height }) =>
                    width > 0 && height > 0 ? (
                      <Component
                        key={animateKey}
                        width={width}
                        height={height}
                        animate
                        styleOverrides={nestedOverrides}
                        motionOverrides={motionOverrides}
                        externalData={importedData ?? undefined}
                      />
                    ) : null
                  }
                </ParentSize>
              </div>
              {/* Corner resize handle */}
              <div
                onMouseDown={handleCardResize}
                style={{
                  position: 'absolute',
                  right: 0,
                  bottom: 0,
                  width: 20,
                  height: 20,
                  cursor: 'nwse-resize',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: tokens.colors.textMuted,
                }}
              >
                {ResizeHandleIcon}
              </div>
            </div>
          </div>
        </div>

        {/* Split divider */}
        <div
          onMouseDown={handleSplitDrag}
          style={{
            width: 6,
            cursor: 'col-resize',
            background: tokens.colors.borderLight,
            flexShrink: 0,
            position: 'relative',
            transition: 'background 0.1s',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = tokens.colors.series.blue;
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = tokens.colors.borderLight;
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              pointerEvents: 'none',
            }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: 3,
                  height: 3,
                  borderRadius: '50%',
                  background: tokens.colors.textMuted,
                }}
              />
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div
          style={{
            flex: 1,
            minWidth: 280,
            display: 'flex',
            flexDirection: 'column',
            background: tokens.colors.surface,
            overflow: 'hidden',
          }}
        >
          {/* Tab bar with pill styling */}
          <div
            style={{
              display: 'flex',
              gap: 4,
              padding: '8px 12px',
              borderBottom: `1px solid ${tokens.colors.borderLight}`,
              flexShrink: 0,
            }}
          >
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                style={{
                  flex: 1,
                  padding: '6px 0',
                  background: activeTab === tab.key
                    ? `${tokens.colors.series.blue}15`
                    : 'none',
                  border: activeTab === tab.key
                    ? `1px solid ${tokens.colors.series.blue}40`
                    : '1px solid transparent',
                  borderRadius: tokens.radii.md,
                  cursor: 'pointer',
                  fontSize: 11,
                  fontWeight: activeTab === tab.key ? 600 : 400,
                  fontFamily: tokens.fonts.ui,
                  color: activeTab === tab.key
                    ? tokens.colors.series.blue
                    : tokens.colors.textMuted,
                  transition: 'all 0.15s',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div style={{ flex: 1, overflow: 'auto' }}>

            {/* STYLES TAB — uses ControlSection with upgraded controls */}
            {activeTab === 'styles' && (
              <div>
                {schema.styleControls.length === 0 ? (
                  <p style={{ padding: 16, color: tokens.colors.textMuted, fontSize: 13, fontFamily: tokens.fonts.ui }}>
                    No style controls available for this chart.
                  </p>
                ) : (
                  <ControlSection
                    controls={schema.styleControls}
                    overrides={styleOverrides}
                    defaults={styleDefaults}
                    onOverride={handleOverride}
                  />
                )}
              </div>
            )}

            {/* MOTION TAB — uses ControlSection with upgraded controls */}
            {activeTab === 'motion' && (
              <div>
                {schema.motionControls.length === 0 ? (
                  <p style={{ padding: 16, color: tokens.colors.textMuted, fontSize: 13, fontFamily: tokens.fonts.ui }}>
                    No motion controls available for this chart.
                  </p>
                ) : (
                  <ControlSection
                    controls={schema.motionControls}
                    overrides={motionOverrideState}
                    defaults={{}}
                    onOverride={(key, value) => handleOverride(`motion.${key}`, value)}
                  />
                )}

                {/* Generated code preview */}
                {(Object.keys(styleOverrides).length > 0 || Object.keys(motionOverrideState).length > 0) && (
                  <div style={{ padding: '0 16px 16px' }}>
                    <div style={{
                      fontSize: 11,
                      fontWeight: 600,
                      fontFamily: tokens.fonts.ui,
                      color: tokens.colors.textSecondary,
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                      marginBottom: 8,
                    }}>
                      Generated Code
                    </div>
                    <pre style={{
                      padding: 12,
                      background: tokens.colors.bg,
                      border: `1px solid ${tokens.colors.borderLight}`,
                      borderRadius: tokens.radii.sm,
                      fontSize: 11,
                      fontFamily: tokens.fonts.mono,
                      color: tokens.colors.textPrimary,
                      lineHeight: 1.6,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      overflow: 'auto',
                      maxHeight: 200,
                      margin: 0,
                    }}>
                      {`import { ${meta.componentName} } from './charts/${entry.folderName}/${entry.folderName}';${
                        Object.keys(styleOverrides).length > 0
                          ? `\n\nconst styleOverrides = ${JSON.stringify(unflattenOverrides(styleOverrides), null, 2)};`
                          : ''
                      }${
                        Object.keys(motionOverrideState).length > 0
                          ? `\n\nconst motionOverrides = ${JSON.stringify(motionOverrides, null, 2)};`
                          : ''
                      }

export function MyChart() {
  return (
    <${meta.componentName}
      width={800}
      height={450}
      animate${Object.keys(styleOverrides).length > 0 ? '\n      styleOverrides={styleOverrides}' : ''}${Object.keys(motionOverrideState).length > 0 ? '\n      motionOverrides={motionOverrides}' : ''}
    />
  );
}`}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {/* THEME TAB */}
            {activeTab === 'theme' && (
              <div style={{ padding: 16 }}>
                <div style={{
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: tokens.fonts.ui,
                  color: tokens.colors.textSecondary,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: 12,
                }}>
                  Color Theme
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 24 }}>
                  {THEME_NAMES.map((t) => {
                    const isActive = t === themeName;
                    const previews = THEME_PREVIEWS[t] ?? ['#666', '#999', '#ccc'];
                    return (
                      <button
                        key={t}
                        onClick={() => setTheme(t)}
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
                            <span key={i} style={{
                              width: 10,
                              height: 10,
                              borderRadius: '50%',
                              background: c,
                              flexShrink: 0,
                            }} />
                          ))}
                        </div>
                        <span style={{
                          fontSize: 11,
                          fontFamily: tokens.fonts.ui,
                          fontWeight: isActive ? 600 : 400,
                          color: isActive ? tokens.colors.series.blue : tokens.colors.textSecondary,
                          textTransform: 'capitalize',
                        }}>
                          {t}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div style={{
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: tokens.fonts.ui,
                  color: tokens.colors.textSecondary,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: 12,
                }}>
                  Series Palette
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 24 }}>
                  {Object.entries(tokens.colors.series).map(([name, color]) => (
                    <div
                      key={name}
                      title={`${name}: ${color}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '4px 8px',
                        background: tokens.colors.bg,
                        borderRadius: tokens.radii.sm,
                        fontSize: 10,
                        fontFamily: tokens.fonts.mono,
                        color: tokens.colors.textSecondary,
                      }}
                    >
                      <div style={{
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        background: color,
                        flexShrink: 0,
                      }} />
                      {name}
                    </div>
                  ))}
                </div>

                <div style={{
                  fontSize: 11,
                  fontWeight: 600,
                  fontFamily: tokens.fonts.ui,
                  color: tokens.colors.textSecondary,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: 12,
                }}>
                  Token Preview
                </div>
                <div style={{
                  fontSize: 11,
                  fontFamily: tokens.fonts.mono,
                  color: tokens.colors.textSecondary,
                  lineHeight: 2,
                }}>
                  {[
                    ['bg', tokens.colors.bg],
                    ['surface', tokens.colors.surface],
                    ['accent', tokens.colors.accent],
                    ['textPrimary', tokens.colors.textPrimary],
                    ['textMuted', tokens.colors.textMuted],
                    ['border', tokens.colors.border],
                    ['positive', tokens.colors.positive],
                    ['negative', tokens.colors.negative],
                  ].map(([name, color]) => (
                    <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 14,
                        height: 14,
                        borderRadius: 2,
                        background: color,
                        border: `1px solid ${tokens.colors.borderLight}`,
                        flexShrink: 0,
                      }} />
                      <span>{name}:</span>
                      <span style={{ color: tokens.colors.textMuted }}>{color}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DATA TAB */}
            {activeTab === 'data' && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                {/* Data actions toolbar */}
                <div style={{
                  display: 'flex',
                  gap: 6,
                  padding: '10px 12px',
                  borderBottom: `1px solid ${tokens.colors.borderLight}`,
                  flexShrink: 0,
                  flexWrap: 'wrap',
                  alignItems: 'center',
                }}>
                  {importedData && (
                    <button
                      onClick={handleResetData}
                      style={{
                        background: 'none',
                        border: `1px solid ${tokens.colors.border}`,
                        borderRadius: tokens.radii.sm,
                        padding: '4px 10px',
                        cursor: 'pointer',
                        fontSize: 11,
                        fontFamily: tokens.fonts.ui,
                        color: tokens.colors.textSecondary,
                      }}
                    >
                      Reset
                    </button>
                  )}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    style={{
                      background: 'none',
                      border: `1px solid ${tokens.colors.border}`,
                      borderRadius: tokens.radii.sm,
                      padding: '4px 10px',
                      cursor: 'pointer',
                      fontSize: 11,
                      fontFamily: tokens.fonts.ui,
                      color: tokens.colors.textSecondary,
                    }}
                  >
                    Upload
                  </button>
                  <button
                    onClick={() => navigator.clipboard.writeText(dataJson)}
                    style={{
                      background: 'none',
                      border: `1px solid ${tokens.colors.border}`,
                      borderRadius: tokens.radii.sm,
                      padding: '4px 10px',
                      cursor: 'pointer',
                      fontSize: 11,
                      fontFamily: tokens.fonts.ui,
                      color: tokens.colors.textSecondary,
                    }}
                  >
                    Copy
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,.csv"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                  <div style={{ flex: 1 }} />
                  {/* Validation status */}
                  {dataValid && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontFamily: tokens.fonts.ui }}>
                      <svg width="14" height="14" viewBox="0 0 14 14">
                        <circle cx="7" cy="7" r="6" fill={tokens.colors.positive} opacity="0.15" />
                        <path d="M4 7L6 9L10 5" stroke={tokens.colors.positive} fill="none" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                      <span style={{ color: tokens.colors.positive }}>Applied</span>
                    </div>
                  )}
                  {dataError && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontFamily: tokens.fonts.ui }}>
                      <svg width="14" height="14" viewBox="0 0 14 14">
                        <circle cx="7" cy="7" r="6" fill={tokens.colors.negative} opacity="0.15" />
                        <path d="M5 5L9 9M9 5L5 9" stroke={tokens.colors.negative} fill="none" strokeWidth="1.5" strokeLinecap="round" />
                      </svg>
                      <span style={{ color: tokens.colors.negative }}>{dataError}</span>
                    </div>
                  )}
                </div>
                {/* JSON editor */}
                <div style={{ flex: 1, position: 'relative' }}>
                  <textarea
                    value={dataJson}
                    onChange={(e) => handleDataChange(e.target.value)}
                    spellCheck={false}
                    style={{
                      width: '100%',
                      height: '100%',
                      border: 'none',
                      outline: 'none',
                      resize: 'none',
                      padding: 16,
                      fontSize: 12,
                      fontFamily: tokens.fonts.mono,
                      color: tokens.colors.textPrimary,
                      background: tokens.colors.bg,
                      lineHeight: 1.6,
                      borderLeft: `3px solid ${
                        dataValid
                          ? tokens.colors.positive
                          : dataError
                            ? tokens.colors.negative
                            : 'transparent'
                      }`,
                      transition: 'border-color 0.15s',
                    }}
                  />
                </div>
              </div>
            )}

            {/* SOURCE CODE TAB */}
            {activeTab === 'code' && (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                {/* File tabs */}
                <div style={{
                  display: 'flex',
                  gap: 2,
                  borderBottom: `1px solid ${tokens.colors.borderLight}`,
                  flexShrink: 0,
                  padding: '4px 12px',
                }}>
                  {fileKeys.map((key) => (
                    <button
                      key={key}
                      onClick={() => setActiveFile(key)}
                      style={{
                        padding: '6px 10px',
                        background: activeFile === key ? `${tokens.colors.series.blue}15` : 'none',
                        border: activeFile === key
                          ? `1px solid ${tokens.colors.series.blue}40`
                          : '1px solid transparent',
                        borderRadius: tokens.radii.sm,
                        cursor: 'pointer',
                        fontSize: 11,
                        fontWeight: activeFile === key ? 600 : 400,
                        fontFamily: tokens.fonts.mono,
                        color: activeFile === key ? tokens.colors.series.blue : tokens.colors.textMuted,
                        transition: 'all 0.15s',
                      }}
                    >
                      {fileLabels[key] || key}
                    </button>
                  ))}
                </div>
                {/* Code content */}
                <div style={{ flex: 1, overflow: 'auto', position: 'relative' }}>
                  {sourceLoading ? (
                    <div style={{ padding: 20, color: tokens.colors.textMuted, fontSize: 13 }}>
                      Loading source...
                    </div>
                  ) : (
                    <pre
                      style={{
                        margin: 0,
                        padding: 16,
                        fontSize: 12,
                        fontFamily: tokens.fonts.mono,
                        color: tokens.colors.textPrimary,
                        lineHeight: 1.7,
                        whiteSpace: 'pre',
                        overflowX: 'auto',
                        background: tokens.colors.bg,
                        minHeight: '100%',
                      }}
                    >
                      {sourceFiles[activeFile] ?? '// File not found'}
                    </pre>
                  )}
                  {/* Copy button */}
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(sourceFiles[activeFile] ?? '');
                    }}
                    style={{
                      position: 'absolute',
                      top: 8,
                      right: 8,
                      background: tokens.colors.surface,
                      border: `1px solid ${tokens.colors.border}`,
                      borderRadius: tokens.radii.sm,
                      padding: '3px 10px',
                      cursor: 'pointer',
                      fontSize: 11,
                      fontFamily: tokens.fonts.ui,
                      color: tokens.colors.textSecondary,
                    }}
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function PlaygroundPage({ chartId }: { chartId: string }) {
  return (
    <ThemeProvider>
      <PlaygroundPageInner chartId={chartId} />
    </ThemeProvider>
  );
}
