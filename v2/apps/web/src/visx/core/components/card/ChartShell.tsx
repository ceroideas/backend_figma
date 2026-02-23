import React, { useState, useRef, useCallback } from 'react';
import { ParentSize } from '@visx/responsive';
import { useTheme } from '@core/theme';
import { ChartToolbar } from './Toolbar';
import { FullscreenModal } from './FullscreenModal';
import { EmbedModal } from './EmbedModal';
import { DataTableOverlay } from './DataTableOverlay';
import type { DataTableSection } from './DataTableOverlay';
import { AnnotationToolbar } from './AnnotationToolbar';
import { AnnotationEditor } from './AnnotationEditor';
import { AnnotationProvider } from './AnnotationContext';
import { generateAnnotationId } from '../../annotations/annotationUtils';
import type { ExportRow } from '../../types/chart';
import type { Annotation, AnnotationType } from '../../types/annotation';
import { ChartErrorBoundary } from './ChartErrorBoundary';
import { bakeLegendIntoSvg } from '@core/export';
import { InViewProvider } from '@core/motion';


interface ChartShellProps {
  title: string;
  subtitle?: string;
  source?: string;
  chartType: string;
  getData: () => ExportRow[];
  getDataSections?: () => DataTableSection[];
  initialAnnotations?: Annotation[];
  children: (dims: {
    width: number;
    height: number;
    animate: boolean;
    annotations: Annotation[];
    editorActive: boolean;
    selectedAnnotationId: string | null;
    onAnnotationSelect: (id: string | null, screenPos?: { x: number; y: number }) => void;
    externalData?: ExportRow[];
  }) => React.ReactNode;
}

export function ChartShell({
  title,
  subtitle,
  source,
  chartType,
  getData,
  getDataSections,
  initialAnnotations = [],
  children,
}: ChartShellProps) {
    const { tokens } = useTheme();
    const [fullscreen, setFullscreen] = useState(false);
    const [showData, setShowData] = useState(false);
    const [showEmbed, setShowEmbed] = useState(false);
    const [hovered, setHovered] = useState(false);
    const [importedData, setImportedData] = useState<ExportRow[] | null>(null);
    const [exporting, setExporting] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const svgRef = useRef<SVGSVGElement | null>(null);

    // Annotation state
    const [annotations, setAnnotations] = useState<Annotation[]>(initialAnnotations);
    const [editorActive, setEditorActive] = useState(false);
    const [selectedAnnotationId, setSelectedAnnotationId] = useState<string | null>(null);
    const [creatingType, setCreatingType] = useState<AnnotationType | null>(null);
    const [editorPosition, setEditorPosition] = useState<{ x: number; y: number }>({ x: 20, y: 20 });

    const getSvg = useCallback((): Promise<SVGSVGElement | null> => {
      // Disable animation so framer-motion elements render in their final
      // static state, then capture the SVG after React fully re-renders.
      return new Promise((resolve) => {
        setExporting(true);
        // Wait for React to commit the re-render with animate=false.
        // Use setTimeout(300) to let React's batched reconciliation complete,
        // then double-rAF to ensure the browser has painted the static elements.
        setTimeout(() => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              const container = containerRef.current;
              if (!container) { resolve(null); setTimeout(() => setExporting(false), 50); return; }

              svgRef.current = null;
              const svg = container.querySelector('svg') ?? null;
              if (!svg) { resolve(null); setTimeout(() => setExporting(false), 50); return; }
              svgRef.current = svg;

              // Strip any residual Framer Motion transform styles from SVG elements
              // before capture. When animate switches to false, React replaces
              // <motion.rect> with <rect>, but stale inline transforms can persist
              // on elements that were mid-animation.
              svg.querySelectorAll('[style]').forEach((el) => {
                const htmlEl = el as HTMLElement;
                if (htmlEl.style.transform) htmlEl.style.transform = '';
                if (htmlEl.style.transformOrigin) htmlEl.style.transformOrigin = '';
              });

              // Extract legend items from HTML and bake into SVG for export
              const legendButtons = container.querySelectorAll('.legend-btn');
              if (legendButtons.length > 0) {
                const compositeSvg = bakeLegendIntoSvg(svg, legendButtons);
                resolve(compositeSvg);
              } else {
                resolve(svg);
              }

              setTimeout(() => setExporting(false), 50);
            });
          });
        }, 300);
      });
    }, []);

    // Annotation CRUD
    const handleAnnotationSelect = useCallback((id: string | null, screenPos?: { x: number; y: number }) => {
      setSelectedAnnotationId(id);
      if (screenPos && containerRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect();
        setEditorPosition({
          x: screenPos.x - containerRect.left + containerRef.current.offsetLeft,
          y: screenPos.y - containerRect.top + containerRef.current.offsetTop,
        });
      }
    }, []);

    const handleAnnotationCreate = useCallback((annotation: Annotation) => {
      setAnnotations((prev) => [...prev, annotation]);
      setSelectedAnnotationId(annotation.id);
      setCreatingType(null);
    }, []);

    const handleAnnotationUpdate = useCallback((id: string, changes: Partial<Annotation>) => {
      setAnnotations((prev) =>
        prev.map((a) => (a.id === id ? { ...a, ...changes } as Annotation : a)),
      );
    }, []);

    const handleAnnotationDelete = useCallback((id: string) => {
      setAnnotations((prev) => prev.filter((a) => a.id !== id));
      setSelectedAnnotationId(null);
    }, []);

    const handleAnnotationDuplicate = useCallback((id: string) => {
      setAnnotations((prev) => {
        const original = prev.find((a) => a.id === id);
        if (!original) return prev;
        const copy = { ...original, id: generateAnnotationId(original.type), label: (original.label ?? '') + ' (copy)' };
        return [...prev, copy as Annotation];
      });
    }, []);

    const handleClearAll = useCallback(() => {
      setAnnotations([]);
      setSelectedAnnotationId(null);
    }, []);

    const handleDone = useCallback(() => {
      setEditorActive(false);
      setSelectedAnnotationId(null);
      setCreatingType(null);
    }, []);

    const handleSelectType = useCallback((type: AnnotationType) => {
      setCreatingType((prev) => (prev === type ? null : type));
      setSelectedAnnotationId(null);
    }, []);

    const handleToggleEditor = useCallback(() => {
      setEditorActive((prev) => !prev);
      if (editorActive) {
        setSelectedAnnotationId(null);
        setCreatingType(null);
      }
    }, [editorActive]);

    const handleDataImport = useCallback((rows: ExportRow[]) => {
      if (rows.length > 0) {
        setImportedData(rows);
      }
    }, []);

    const handleToggleAnnotations = useCallback(() => {
      setAnnotations((prev) =>
        prev.map((a) => ({ ...a, visible: !a.visible } as Annotation)),
      );
    }, []);

    const selectedAnnotation = annotations.find((a) => a.id === selectedAnnotationId);

    // Container dimensions for editor safe-positioning
    const containerWidth = containerRef.current?.offsetWidth ?? 600;
    const containerHeight = containerRef.current?.offsetHeight ?? 400;

    const annotationContextValue = {
      creatingType,
      onCreate: handleAnnotationCreate,
    };

    const renderChart = (dims: { width: number; height: number }) => (
      <InViewProvider rootRef={containerRef}>
        <AnnotationProvider value={annotationContextValue}>
          {children({
            ...dims,
            animate: !exporting,
            annotations,
            editorActive,
            selectedAnnotationId,
            onAnnotationSelect: handleAnnotationSelect,
            externalData: importedData ?? undefined,
          })}
        </AnnotationProvider>
      </InViewProvider>
    );

    const renderAtSize = (parentWidth: number, parentHeight: number) => {
      const cw = Math.max(parentWidth, 100);
      const ch = Math.max(parentHeight, 100);
      svgRef.current = null;
      return renderChart({ width: cw, height: ch });
    };

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          background: tokens.colors.surface,
          borderRadius: 0,
          border: `1px solid ${tokens.colors.borderLight}`,
          overflow: 'visible',
          boxShadow: tokens.shadows.card,
        }}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* Economist-style red accent rule */}
        <div
          style={{
            height: 4,
            background: tokens.colors.accent,
            width: '100%',
            flexShrink: 0,
          }}
        />

        {/* Header row — title on left, toolbar on right */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            padding: '10px 12px 0',
            flexShrink: 0,
            position: 'relative',
            zIndex: tokens.zIndex.controls,
            gap: 8,
          }}
        >
          {/* Drag handle — hidden during annotation edit mode */}
          {!editorActive && (
          <div
            className="chart-drag-handle"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              width: 20,
              height: 24,
              flexShrink: 0,
              opacity: hovered ? 0.5 : 0,
              transition: 'opacity 150ms',
              cursor: 'grab',
            }}
            title="Drag to reorder"
          >
            <svg width="10" height="18" viewBox="0 0 10 18" fill={tokens.colors.textSecondary} style={{ pointerEvents: 'none' }}>
              <circle cx="2.5" cy="2" r="1.5" />
              <circle cx="7.5" cy="2" r="1.5" />
              <circle cx="2.5" cy="9" r="1.5" />
              <circle cx="7.5" cy="9" r="1.5" />
              <circle cx="2.5" cy="16" r="1.5" />
              <circle cx="7.5" cy="16" r="1.5" />
            </svg>
          </div>
          )}

          {/* Title and subtitle */}
          <div style={{ flex: 1, minWidth: 0 }}>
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
              {title}
            </h3>
            {subtitle && (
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
                {subtitle}
              </p>
            )}
          </div>

          <ChartToolbar
            getSvg={getSvg}
            getData={getData}
            title={title}
            subtitle={subtitle}
            chartType={chartType}
            onFullscreen={() => setFullscreen(true)}
            onShowData={() => setShowData(!showData)}
            onShowEmbed={() => setShowEmbed(true)}
            onConfigure={() => { window.location.href = `/playground/${chartType}`; }}
            onToggleAnnotations={handleToggleAnnotations}
            hasAnnotations={annotations.length > 0}
            onDataImport={handleDataImport}
            onAnnotateExcalidraw={async () => {
              try {
                const svg = await getSvg();
                if (!svg) return;
                const { captureSvgForAnnotation } = await import('../../../lib/captureSvgForAnnotation');
                await captureSvgForAnnotation(svg, chartType, {
                  title,
                  subtitle,
                  accentColor: tokens.colors.accent,
                  fontFamily: tokens.fonts.ui,
                  titleColor: tokens.colors.textPrimary,
                  subtitleColor: tokens.colors.textMuted,
                  bgColor: tokens.colors.surface,
                });
                window.location.href = `/annotate/${chartType}`;
              } catch (err) {
                console.error('Annotate capture failed:', err);
              }
            }}
          />
        </div>

        {/* Annotation toolbar */}
        {editorActive && (
          <div style={{ padding: '8px 16px 0', flexShrink: 0 }}>
            <AnnotationToolbar
              onSelectType={handleSelectType}
              onClearAll={handleClearAll}
              onDone={handleDone}
              activeType={creatingType}
              annotationCount={annotations.length}
            />
          </div>
        )}

        {/* Chart area — flex: 1 fills remaining height */}
        <div
          ref={containerRef}
          style={{
            padding: '4px 16px 8px',
            position: 'relative',
            flex: 1,
            minHeight: 0,
            overflow: 'hidden',
            userSelect: 'none',
            WebkitUserSelect: 'none',
          }}
        >
          <ChartErrorBoundary chartTitle={title}>
            <ParentSize debounceTime={150}>
              {({ width: parentWidth, height: parentHeight }) =>
                parentWidth > 40 && parentHeight > 20
                  ? renderAtSize(parentWidth, parentHeight)
                  : null
              }
            </ParentSize>
          </ChartErrorBoundary>

          {/* Annotation editor popover */}
          {editorActive && selectedAnnotation && (
            <AnnotationEditor
              annotation={selectedAnnotation}
              position={editorPosition}
              containerRect={{ width: containerWidth, height: containerHeight }}
              onUpdate={handleAnnotationUpdate}
              onDelete={handleAnnotationDelete}
              onDuplicate={handleAnnotationDuplicate}
              onClose={() => setSelectedAnnotationId(null)}
            />
          )}

          <DataTableOverlay
            isOpen={showData}
            onClose={() => setShowData(false)}
            data={getData()}
            title={title}
            sections={getDataSections?.()}
          />
        </div>

        {/* Source line */}
        {source && (
          <div
            style={{
              padding: '0 20px 14px',
              fontSize: 11,
              color: tokens.colors.textMuted,
              fontFamily: tokens.fonts.ui,
              lineHeight: 1.4,
              flexShrink: 0,
            }}
          >
            Source: {source}
          </div>
        )}

        {/* Fullscreen */}
        <FullscreenModal
          isOpen={fullscreen}
          onClose={() => setFullscreen(false)}
          title={title}
        >
          <div style={{ width: '100%', height: '100%' }}>
            <ParentSize debounceTime={150}>
              {({ width, height }) =>
                width > 0 && height > 0 ? renderAtSize(width, height) : null
              }
            </ParentSize>
          </div>
        </FullscreenModal>

        {/* Embed */}
        <EmbedModal
          isOpen={showEmbed}
          onClose={() => setShowEmbed(false)}
          chartType={chartType}
          title={title}
          getData={getData}
        />


      </div>
    );
}
