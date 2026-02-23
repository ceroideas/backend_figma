import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { ParentSize } from '@visx/responsive';
import { useTheme } from '@core/theme';
import type { ChartType, ExportRow } from '@core/types/chart';
import type { ChartSchema, OverrideMap } from './playground.types';
import { getSchema } from './schemas';
import { unflattenOverrides } from './utils/deepMerge';
import { PlaygroundSidebar } from './PlaygroundSidebar';
import { PlaygroundCodePanel } from './PlaygroundCodePanel';
import { PlaygroundDataPanel } from './PlaygroundDataPanel';
import { IconButton } from './controls/IconButton';
import { exportPng } from '@core/export';
import { exportSvg } from '@core/export';

// Import default style objects for resolving current values
import { areaStyles } from '../charts/AreaChart/AreaChart.styles';
import { barStyles } from '../charts/BarChart/BarChart.styles';
import { lineStyles } from '../charts/LineChart/LineChart.styles';
import { donutStyles } from '../charts/DonutChart/DonutChart.styles';
import { heatmapStyles } from '../charts/Heatmap/Heatmap.styles';
import { treemapStyles } from '../charts/Treemap/Treemap.styles';
import { radarStyles } from '../charts/RadarChart/RadarChart.styles';
import { scatterStyles } from '../charts/ScatterPlot/ScatterPlot.styles';
import { brushStyles } from '../charts/BrushChart/BrushChart.styles';
import { fanStyles } from '../charts/FanChart/FanChart.styles';
import { waterfallStyles } from '../charts/WaterfallChart/WaterfallChart.styles';

const styleDefaultsMap: Partial<Record<ChartType, Record<string, unknown>>> = {
  area: areaStyles,
  bar: barStyles,
  line: lineStyles,
  donut: donutStyles,
  heatmap: heatmapStyles,
  treemap: treemapStyles,
  radar: radarStyles,
  scatter: scatterStyles,
  brush: brushStyles,
  fan: fanStyles,
  waterfall: waterfallStyles,
};

interface PlaygroundModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  chartType: ChartType;
  getData?: () => ExportRow[];
  ChartComponent: React.ComponentType<{
    width: number;
    height: number;
    animate?: boolean;
    styleOverrides?: Record<string, unknown>;
    externalData?: ExportRow[];
  }>;
}

/* ── SVG Icons (inline, no deps) ── */

const ReplayIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M2 8a6 6 0 0 1 10.2-4.3L11 5h4V1l-1.6 1.6A7.5 7.5 0 1 0 15.5 8h-1.5A6 6 0 0 1 2 8z" fill="currentColor" />
  </svg>
);

const ResetIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const DownloadIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M8 2v8m0 0l-3-3m3 3l3-3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M3 12v1.5h10V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const CloseIcon = (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/* ── Card resize handle SVG ── */

const ResizeHandleIcon = (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ opacity: 0.5 }}>
    <path d="M10 2L2 10M10 6L6 10M10 10L10 10" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

export function PlaygroundModal({
  isOpen,
  onClose,
  title,
  chartType,
  getData,
  ChartComponent,
}: PlaygroundModalProps) {
  const { tokens } = useTheme();
  const [styleOverrides, setStyleOverrides] = useState<OverrideMap>({});
  const [motionOverrides, setMotionOverrides] = useState<OverrideMap>({});
  const [animateKey, setAnimateKey] = useState(0);
  const [externalData, setExternalData] = useState<ExportRow[] | null>(null);
  const [showDownload, setShowDownload] = useState(false);

  // Card dimensions for resizable preview
  const [cardSize, setCardSize] = useState({ width: 560, height: 380 });
  const cardRef = useRef<HTMLDivElement>(null);

  // Draggable split
  const [splitPct, setSplitPct] = useState(65);
  const splitDragging = useRef(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const schema = getSchema(chartType);
  const styleDefaults = styleDefaultsMap[chartType] ?? {};

  // ESC + body scroll lock
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Close download dropdown on click outside
  useEffect(() => {
    if (!showDownload) return;
    const handler = () => setShowDownload(false);
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [showDownload]);

  const handleOverride = useCallback((key: string, value: string | number | boolean) => {
    if (key.startsWith('motion.')) {
      const cleanKey = key.slice(7);
      setMotionOverrides((prev) => ({ ...prev, [cleanKey]: value }));
    } else {
      setStyleOverrides((prev) => ({ ...prev, [key]: value }));
    }
  }, []);

  const handleReset = useCallback(() => {
    setStyleOverrides({});
    setMotionOverrides({});
    setExternalData(null);
  }, []);

  const handleReplay = useCallback(() => {
    setAnimateKey((k) => k + 1);
  }, []);

  const handleDataChange = useCallback((data: ExportRow[] | null) => {
    setExternalData(data);
  }, []);

  const nestedOverrides = useMemo(
    () => (Object.keys(styleOverrides).length > 0 ? unflattenOverrides(styleOverrides) : undefined),
    [styleOverrides],
  );

  // Export helpers
  const getSvg = useCallback((): SVGSVGElement | null => {
    return cardRef.current?.querySelector('svg') ?? null;
  }, []);

  const handleExport = useCallback(async (format: 'png' | 'jpeg' | 'svg') => {
    const svg = getSvg();
    if (!svg) return;
    const filename = `${title.replace(/\s+/g, '-').toLowerCase()}`;
    if (format === 'svg') {
      exportSvg(svg, filename);
    } else {
      await exportPng(svg, filename, 2, format);
    }
    setShowDownload(false);
  }, [getSvg, title]);

  // Card resize via corner drag
  const handleCardResize = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startY = e.clientY;
    const startW = cardSize.width;
    const startH = cardSize.height;

    const onMove = (ev: MouseEvent) => {
      const dw = ev.clientX - startX;
      const dh = ev.clientY - startY;
      setCardSize({
        width: Math.max(280, startW + dw),
        height: Math.max(200, startH + dh),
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
    splitDragging.current = true;
    const container = containerRef.current;
    if (!container) return;

    const onMove = (ev: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setSplitPct(Math.min(80, Math.max(40, pct)));
    };
    const onUp = () => {
      splitDragging.current = false;
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onUp);
    };
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onUp);
  }, []);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: tokens.zIndex.overlay,
        background: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '95vw',
          maxWidth: 1400,
          height: '90vh',
          background: tokens.colors.surface,
          borderRadius: tokens.radii.lg,
          border: `1px solid ${tokens.colors.border}`,
          boxShadow: tokens.shadows.modal,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 16px',
            borderBottom: `1px solid ${tokens.colors.borderLight}`,
            flexShrink: 0,
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: 14,
              fontWeight: 600,
              fontFamily: tokens.fonts.ui,
              color: tokens.colors.textPrimary,
            }}
          >
            {title}
          </h2>
          <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
            <IconButton icon={ReplayIcon} tooltip="Replay animation" onClick={handleReplay} />
            <IconButton
              icon={ResetIcon}
              tooltip="Reset all"
              onClick={handleReset}
              hoverColor={tokens.colors.negative}
            />
            {/* Download button with dropdown */}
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
                  onClick={(e) => e.stopPropagation()}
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
            <div
              style={{
                width: 1,
                height: 20,
                background: tokens.colors.borderLight,
                margin: '0 4px',
              }}
            />
            <IconButton icon={CloseIcon} tooltip="Close" onClick={onClose} />
          </div>
        </div>

        {/* Body: Chart + Sidebar with draggable split */}
        <div
          ref={containerRef}
          style={{ display: 'flex', flex: 1, overflow: 'hidden' }}
        >
          {/* Chart preview with dot-grid background */}
          <div
            style={{
              flex: `0 0 ${splitPct}%`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 32,
              overflow: 'hidden',
              background: tokens.colors.bg,
              backgroundImage: `radial-gradient(${tokens.colors.border} 1px, transparent 1px)`,
              backgroundSize: '20px 20px',
              position: 'relative',
            }}
          >
            {/* Chart card */}
            <div
              ref={cardRef}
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
              {/* Chart area */}
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <ParentSize debounceTime={50}>
                  {({ width, height }) =>
                    width > 0 && height > 0 ? (
                      <ChartComponent
                        key={animateKey}
                        width={width}
                        height={height}
                        animate
                        styleOverrides={nestedOverrides}
                        {...(externalData ? { externalData } : {})}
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
              (e.target as HTMLElement).style.background = tokens.colors.series.blue;
            }}
            onMouseLeave={(e) => {
              (e.target as HTMLElement).style.background = tokens.colors.borderLight;
            }}
          >
            {/* Grip dots */}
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
          <div style={{ flex: 1, minWidth: 260, overflow: 'hidden' }}>
            <PlaygroundSidebar
              schema={schema}
              styleOverrides={styleOverrides}
              motionOverrides={motionOverrides}
              styleDefaults={styleDefaults}
              onOverride={handleOverride}
              codePanel={
                <PlaygroundCodePanel
                  chartType={chartType}
                  styleOverrides={styleOverrides}
                  schema={schema}
                />
              }
              dataPanel={
                getData ? (
                  <PlaygroundDataPanel
                    getData={getData}
                    title={title}
                    onDataChange={handleDataChange}
                  />
                ) : undefined
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
