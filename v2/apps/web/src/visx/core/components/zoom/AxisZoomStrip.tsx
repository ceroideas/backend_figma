import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useTheme } from '../../theme/ThemeContext';

interface AxisZoomStripProps {
  innerWidth: number;
  innerHeight: number;
  /** Current zoom domain [min, max] — null when not zoomed */
  zoomDomain: [number, number] | null;
  /** Full (unzoomed) domain [min, max] */
  fullDomain: [number, number];
  /** Called with pixel-space brush selection */
  onBrushEnd: (domain: { x0: number; x1: number }) => void;
  /** Called with pixel delta + strip width for panning */
  onPan: (deltaPx: number, pxWidth: number) => void;
  /** Reset zoom (double-click) */
  onReset: () => void;
}

const TRACK_Y = 28; // below tick labels
const TRACK_HEIGHT = 2;
const RANGE_HEIGHT = 3;
const HANDLE_W = 12;
const HANDLE_H = 12;
const HANDLE_RX = 3;
const HIT_PAD = 12;

type DragMode = 'brush' | 'pan' | 'handle-left' | 'handle-right';

interface DragState {
  mode: DragMode;
  startX: number;
  originLeft: number;
  originRight: number;
}

export function AxisZoomStrip({
  innerWidth,
  innerHeight,
  zoomDomain,
  fullDomain,
  onBrushEnd,
  onPan,
  onReset,
}: AxisZoomStripProps) {
  const { tokens } = useTheme();
  const [drag, setDrag] = useState<DragState | null>(null);
  const [brushPreview, setBrushPreview] = useState<{ x0: number; x1: number } | null>(null);
  const groupRef = useRef<SVGGElement>(null);
  // Keep mutable refs so window-level listeners access latest values
  const dragRef = useRef<DragState | null>(null);
  const brushPreviewRef = useRef<{ x0: number; x1: number } | null>(null);
  dragRef.current = drag;
  brushPreviewRef.current = brushPreview;

  // Stable refs for callbacks used in window listeners
  const onBrushEndRef = useRef(onBrushEnd);
  const onPanRef = useRef(onPan);
  onBrushEndRef.current = onBrushEnd;
  onPanRef.current = onPan;

  const top = innerHeight + TRACK_Y;
  const accent = tokens.colors.series.blue;
  const trackColor = tokens.colors.border;

  const domainToFrac = useCallback(
    (val: number) => {
      const [fMin, fMax] = fullDomain;
      const range = fMax - fMin;
      if (range === 0) return 0;
      return (val - fMin) / range;
    },
    [fullDomain],
  );

  const rangeLeft = zoomDomain ? domainToFrac(zoomDomain[0]) * innerWidth : 0;
  const rangeRight = zoomDomain ? domainToFrac(zoomDomain[1]) * innerWidth : innerWidth;
  const rangeWidth = rangeRight - rangeLeft;

  // Convert client coords → local SVG x
  const clientToLocalX = useCallback(
    (clientX: number) => {
      if (!groupRef.current) return 0;
      const svg = groupRef.current.ownerSVGElement;
      if (!svg) return 0;
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = 0;
      const ctm = groupRef.current.getScreenCTM()?.inverse();
      if (!ctm) return 0;
      return pt.matrixTransform(ctm).x;
    },
    [],
  );

  const handlePointerDown = useCallback(
    (e: React.MouseEvent | React.TouchEvent, mode: DragMode) => {
      e.stopPropagation();
      e.preventDefault();
      const clientEvent = 'touches' in e ? e.touches[0] : e;
      const x = clientToLocalX(clientEvent.clientX);
      const state: DragState = {
        mode,
        startX: x,
        originLeft: rangeLeft,
        originRight: rangeRight,
      };
      setDrag(state);
      dragRef.current = state;
      if (mode === 'brush') {
        const bp = { x0: x, x1: x };
        setBrushPreview(bp);
        brushPreviewRef.current = bp;
      }
    },
    [clientToLocalX, rangeLeft, rangeRight],
  );

  // Window-level move/up so dragging doesn't break when mouse leaves the strip
  useEffect(() => {
    if (!drag) return;

    // Prevent text selection on the page during drag
    const prevUserSelect = document.body.style.userSelect;
    document.body.style.userSelect = 'none';

    const handleMove = (e: MouseEvent | TouchEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const x = clientToLocalX(clientX);
      const dx = x - d.startX;

      if (d.mode === 'brush') {
        const bp = { x0: d.startX, x1: x };
        setBrushPreview(bp);
        brushPreviewRef.current = bp;
        return;
      }

      if (d.mode === 'pan') {
        onPanRef.current(-dx, innerWidth);
        const next = { ...d, startX: x };
        setDrag(next);
        dragRef.current = next;
        return;
      }

      if (d.mode === 'handle-left') {
        const newLeft = Math.max(0, Math.min(d.originLeft + dx, d.originRight - HANDLE_W));
        onBrushEndRef.current({ x0: newLeft, x1: d.originRight });
        return;
      }

      if (d.mode === 'handle-right') {
        const newRight = Math.min(innerWidth, Math.max(d.originRight + dx, d.originLeft + HANDLE_W));
        onBrushEndRef.current({ x0: d.originLeft, x1: newRight });
        return;
      }
    };

    const handleUp = () => {
      const d = dragRef.current;
      const bp = brushPreviewRef.current;
      if (d?.mode === 'brush' && bp) {
        const x0 = Math.min(bp.x0, bp.x1);
        const x1 = Math.max(bp.x0, bp.x1);
        if (x1 - x0 > 4) {
          onBrushEndRef.current({ x0, x1 });
        }
      }
      setDrag(null);
      dragRef.current = null;
      setBrushPreview(null);
      brushPreviewRef.current = null;
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    window.addEventListener('touchmove', handleMove);
    window.addEventListener('touchend', handleUp);

    return () => {
      document.body.style.userSelect = prevUserSelect;
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', handleUp);
    };
  }, [drag, clientToLocalX, innerWidth]);

  const handleDoubleClick = useCallback(() => {
    onReset();
  }, [onReset]);

  // Brush preview rect
  const previewX = brushPreview ? Math.min(brushPreview.x0, brushPreview.x1) : 0;
  const previewW = brushPreview ? Math.abs(brushPreview.x1 - brushPreview.x0) : 0;

  // Hide the entire strip when not zoomed and not actively brushing
  if (!zoomDomain && !drag && !brushPreview) return null;

  return (
    <g
      ref={groupRef}
      transform={`translate(0, ${top})`}
      aria-label="Zoom control strip"
      style={{ userSelect: 'none' }}
    >
      {/* Track background */}
      <rect
        x={0}
        y={(HANDLE_H - TRACK_HEIGHT) / 2}
        width={innerWidth}
        height={TRACK_HEIGHT}
        rx={1}
        fill={trackColor}
      />

      {/* Invisible hit-area for brush interaction on track */}
      <rect
        x={0}
        y={-HIT_PAD}
        width={innerWidth}
        height={HANDLE_H + HIT_PAD * 2}
        fill="transparent"
        cursor={zoomDomain ? 'default' : 'crosshair'}
        onMouseDown={(e) => handlePointerDown(e, 'brush')}
        onTouchStart={(e) => handlePointerDown(e, 'brush')}
        onDoubleClick={handleDoubleClick}
      />

      {/* Brush preview */}
      {brushPreview && previewW > 0 && (
        <rect
          x={previewX}
          y={0}
          width={previewW}
          height={HANDLE_H}
          rx={2}
          fill={accent}
          fillOpacity={0.15}
          stroke={accent}
          strokeWidth={1}
          strokeOpacity={0.4}
          pointerEvents="none"
        />
      )}

      {/* Zoomed state: filled range + handles */}
      {zoomDomain && (
        <>
          {/* Range segment */}
          <rect
            x={rangeLeft}
            y={(HANDLE_H - RANGE_HEIGHT) / 2}
            width={Math.max(rangeWidth, 1)}
            height={RANGE_HEIGHT}
            rx={1.5}
            fill={accent}
            fillOpacity={0.8}
          />

          {/* Center drag area (pan) — invisible but clickable */}
          <rect
            x={rangeLeft + HANDLE_W}
            y={-HIT_PAD}
            width={Math.max(rangeWidth - HANDLE_W * 2, 0)}
            height={HANDLE_H + HIT_PAD * 2}
            fill="transparent"
            cursor="grab"
            style={{ cursor: drag?.mode === 'pan' ? 'grabbing' : 'grab' }}
            onMouseDown={(e) => handlePointerDown(e, 'pan')}
            onTouchStart={(e) => handlePointerDown(e, 'pan')}
            onDoubleClick={handleDoubleClick}
            aria-label="Drag to pan zoom range"
          />

          {/* Left handle */}
          <rect
            x={rangeLeft - HANDLE_W / 2}
            y={0}
            width={HANDLE_W}
            height={HANDLE_H}
            rx={HANDLE_RX}
            fill={tokens.colors.surface}
            stroke={accent}
            strokeWidth={1.5}
            cursor="ew-resize"
            onMouseDown={(e) => handlePointerDown(e, 'handle-left')}
            onTouchStart={(e) => handlePointerDown(e, 'handle-left')}
            aria-label="Drag to adjust zoom start"
          />
          <line x1={rangeLeft - 1.5} y1={3} x2={rangeLeft - 1.5} y2={HANDLE_H - 3} stroke={accent} strokeWidth={0.75} strokeOpacity={0.5} pointerEvents="none" />
          <line x1={rangeLeft + 1.5} y1={3} x2={rangeLeft + 1.5} y2={HANDLE_H - 3} stroke={accent} strokeWidth={0.75} strokeOpacity={0.5} pointerEvents="none" />

          {/* Right handle */}
          <rect
            x={rangeRight - HANDLE_W / 2}
            y={0}
            width={HANDLE_W}
            height={HANDLE_H}
            rx={HANDLE_RX}
            fill={tokens.colors.surface}
            stroke={accent}
            strokeWidth={1.5}
            cursor="ew-resize"
            onMouseDown={(e) => handlePointerDown(e, 'handle-right')}
            onTouchStart={(e) => handlePointerDown(e, 'handle-right')}
            aria-label="Drag to adjust zoom end"
          />
          <line x1={rangeRight - 1.5} y1={3} x2={rangeRight - 1.5} y2={HANDLE_H - 3} stroke={accent} strokeWidth={0.75} strokeOpacity={0.5} pointerEvents="none" />
          <line x1={rangeRight + 1.5} y1={3} x2={rangeRight + 1.5} y2={HANDLE_H - 3} stroke={accent} strokeWidth={0.75} strokeOpacity={0.5} pointerEvents="none" />
        </>
      )}
    </g>
  );
}
