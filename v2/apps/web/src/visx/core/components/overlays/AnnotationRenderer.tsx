import React from 'react';
import { motion } from 'framer-motion';
import { useChartInView } from '../../motion/InViewContext';
import type {
  Annotation,
  PointAnnotation,
  LineAnnotation,
  RangeAnnotation,
  CalloutAnnotation,
  ShapeAnnotation,
  CoordinateResolver,
} from '../../types/annotation';
import {
  resolveAnnotationPosition,
  resolveLinePosition,
  resolveRangePosition,
  resolveShapePosition,
} from '../../annotations/annotationPositioning';
import { annotationStyles } from './AnnotationRenderer.styles';
import {
  pointVariants,
  lineDrawVariants,
  rangeFadeVariants,
  calloutVariants,
  shapeFadeVariants,
} from './AnnotationRenderer.motion';

interface AnnotationRendererProps {
  annotation: Annotation;
  resolver: CoordinateResolver;
  animate?: boolean;
  isSelected?: boolean;
  onSelect?: (id: string, event?: React.MouseEvent) => void;
}

export function AnnotationRenderer({
  annotation,
  resolver,
  animate = true,
  isSelected,
  onSelect,
}: AnnotationRendererProps) {
  const color = annotation.color ?? annotationStyles.defaultColor;
  const opacity = annotation.opacity ?? annotationStyles.defaultOpacity;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect?.(annotation.id, e);
  };

  switch (annotation.type) {
    case 'point':
      return (
        <PointRenderer
          annotation={annotation}
          resolver={resolver}
          color={color}
          opacity={opacity}
          animate={animate}
          isSelected={isSelected}
          onClick={handleClick}
        />
      );
    case 'line':
      return (
        <LineRenderer
          annotation={annotation}
          resolver={resolver}
          color={color}
          opacity={opacity}
          animate={animate}
          isSelected={isSelected}
          onClick={handleClick}
        />
      );
    case 'range':
      return (
        <RangeRenderer
          annotation={annotation}
          resolver={resolver}
          color={color}
          opacity={opacity}
          animate={animate}
          isSelected={isSelected}
          onClick={handleClick}
        />
      );
    case 'callout':
      return (
        <CalloutRenderer
          annotation={annotation}
          resolver={resolver}
          color={color}
          opacity={opacity}
          animate={animate}
          isSelected={isSelected}
          onClick={handleClick}
        />
      );
    case 'shape':
      return (
        <ShapeRenderer
          annotation={annotation}
          resolver={resolver}
          color={color}
          opacity={opacity}
          animate={animate}
          isSelected={isSelected}
          onClick={handleClick}
        />
      );
    default:
      return null;
  }
}

/* ---- Point ---- */

function PointRenderer({
  annotation,
  resolver,
  color,
  opacity,
  animate,
  isSelected,
  onClick,
}: {
  annotation: PointAnnotation;
  resolver: CoordinateResolver;
  color: string;
  opacity: number;
  animate: boolean;
  isSelected?: boolean;
  onClick: (e: React.MouseEvent) => void;
}) {
  const pos = resolveAnnotationPosition(annotation, resolver);
  if (!pos) return null;

  const inView = useChartInView();
  const size = annotation.markerSize ?? annotationStyles.point.markerSize;
  const [labelDx, labelDy] = annotation.labelOffset ?? [0, -size - 8];

  const markerEl = renderMarker(
    annotation.marker ?? 'circle',
    pos.x,
    pos.y,
    size,
    color,
    opacity,
    annotationStyles.point.stroke,
    annotationStyles.point.strokeWidth,
  );

  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }}>
      {animate ? (
        <motion.g
          variants={pointVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
        >
          {markerEl}
        </motion.g>
      ) : (
        markerEl
      )}
      {annotation.connector && (
        <line
          x1={pos.x}
          y1={pos.y}
          x2={pos.x + labelDx}
          y2={pos.y + labelDy}
          stroke={color}
          strokeWidth={1}
          strokeDasharray="3,2"
          opacity={opacity * 0.6}
        />
      )}
      {annotation.label && (
        <AnnotationLabel
          x={pos.x + labelDx}
          y={pos.y + labelDy}
          text={annotation.label}
          color={color}
          animate={animate}
        />
      )}
      {isSelected && <SelectionRing cx={pos.x} cy={pos.y} r={size + 4} />}
    </g>
  );
}

function renderMarker(
  shape: string,
  cx: number,
  cy: number,
  size: number,
  fill: string,
  opacity: number,
  stroke: string,
  strokeWidth: number,
) {
  switch (shape) {
    case 'diamond': {
      const s = size;
      const d = `M${cx},${cy - s} L${cx + s},${cy} L${cx},${cy + s} L${cx - s},${cy} Z`;
      return <path d={d} fill={fill} fillOpacity={opacity} stroke={stroke} strokeWidth={strokeWidth} />;
    }
    case 'triangle': {
      const s = size;
      const d = `M${cx},${cy - s} L${cx + s},${cy + s * 0.6} L${cx - s},${cy + s * 0.6} Z`;
      return <path d={d} fill={fill} fillOpacity={opacity} stroke={stroke} strokeWidth={strokeWidth} />;
    }
    case 'cross': {
      const s = size * 0.7;
      return (
        <g>
          <line x1={cx - s} y1={cy - s} x2={cx + s} y2={cy + s} stroke={fill} strokeWidth={strokeWidth + 1} />
          <line x1={cx + s} y1={cy - s} x2={cx - s} y2={cy + s} stroke={fill} strokeWidth={strokeWidth + 1} />
        </g>
      );
    }
    default: // circle
      return (
        <circle
          cx={cx}
          cy={cy}
          r={size / 2}
          fill={fill}
          fillOpacity={opacity}
          stroke={stroke}
          strokeWidth={strokeWidth}
        />
      );
  }
}

/* ---- Line ---- */

function LineRenderer({
  annotation,
  resolver,
  color,
  opacity,
  animate,
  isSelected,
  onClick,
}: {
  annotation: LineAnnotation;
  resolver: CoordinateResolver;
  color: string;
  opacity: number;
  animate: boolean;
  isSelected?: boolean;
  onClick: (e: React.MouseEvent) => void;
}) {
  const inView = useChartInView();
  const pos = resolveLinePosition(annotation, resolver);
  if (!pos) return null;

  const sw = annotation.strokeWidth ?? annotationStyles.line.strokeWidth;
  const dash = annotation.strokeDasharray ?? annotationStyles.line.strokeDasharray;
  const d = `M${pos.x1},${pos.y1} L${pos.x2},${pos.y2}`;

  // Label position: for horizontal lines place at left edge, for vertical at top
  const labelX = annotation.orientation === 'horizontal' ? 4 : pos.x1;
  const labelY = annotation.orientation === 'horizontal' ? pos.y1 - 6 : 12;

  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }}>
      {animate ? (
        <motion.path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={sw}
          strokeDasharray={dash}
          opacity={opacity}
          variants={lineDrawVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
        />
      ) : (
        <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeDasharray={dash} opacity={opacity} />
      )}
      {annotation.label && (
        <AnnotationLabel x={labelX} y={labelY} text={annotation.label} color={color} animate={animate} />
      )}
      {isSelected && (
        <path d={d} fill="none" stroke={annotationStyles.selection.stroke} strokeWidth={annotationStyles.selection.strokeWidth} strokeDasharray={annotationStyles.selection.strokeDasharray} />
      )}
    </g>
  );
}

/* ---- Range ---- */

function RangeRenderer({
  annotation,
  resolver,
  color,
  opacity,
  animate,
  isSelected,
  onClick,
}: {
  annotation: RangeAnnotation;
  resolver: CoordinateResolver;
  color: string;
  opacity: number;
  animate: boolean;
  isSelected?: boolean;
  onClick: (e: React.MouseEvent) => void;
}) {
  const inView = useChartInView();
  const pos = resolveRangePosition(annotation, resolver);
  if (!pos) return null;

  const fillOpacity = (annotation.opacity ?? annotationStyles.range.fillOpacity) * opacity;

  // Label in the middle of the band
  const labelX = annotation.orientation === 'horizontal' ? 4 : pos.x + pos.width / 2;
  const labelY = annotation.orientation === 'horizontal' ? pos.y + pos.height / 2 : 12;

  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }}>
      {animate ? (
        <motion.rect
          x={pos.x}
          y={pos.y}
          width={pos.width}
          height={pos.height}
          fill={color}
          fillOpacity={fillOpacity}
          variants={rangeFadeVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
        />
      ) : (
        <rect
          x={pos.x}
          y={pos.y}
          width={pos.width}
          height={pos.height}
          fill={color}
          fillOpacity={fillOpacity}
        />
      )}
      {annotation.label && (
        <AnnotationLabel x={labelX} y={labelY} text={annotation.label} color={color} animate={animate} />
      )}
      {isSelected && (
        <rect
          x={pos.x}
          y={pos.y}
          width={pos.width}
          height={pos.height}
          fill="none"
          stroke={annotationStyles.selection.stroke}
          strokeWidth={annotationStyles.selection.strokeWidth}
          strokeDasharray={annotationStyles.selection.strokeDasharray}
        />
      )}
    </g>
  );
}

/* ---- Callout ---- */

function CalloutRenderer({
  annotation,
  resolver,
  color,
  opacity,
  animate,
  isSelected,
  onClick,
}: {
  annotation: CalloutAnnotation;
  resolver: CoordinateResolver;
  color: string;
  opacity: number;
  animate: boolean;
  isSelected?: boolean;
  onClick: (e: React.MouseEvent) => void;
}) {
  const inView = useChartInView();
  const pos = resolveAnnotationPosition(annotation, resolver);
  if (!pos) return null;

  const [dx, dy] = annotation.labelOffset ?? [12, -24];
  const labelX = pos.x + dx;
  const labelY = pos.y + dy;
  const s = annotationStyles.callout;

  const title = annotation.title ?? annotation.label ?? '';
  const subtitle = annotation.subtitle;
  const boxHeight = subtitle ? s.padding.y * 2 + 28 : s.padding.y * 2 + 16;
  const textWidth = Math.max(title.length, (subtitle ?? '').length) * 7 + s.padding.x * 2;
  const boxWidth = Math.max(60, Math.min(textWidth, 200));

  const content = (
    <g>
      {/* Connector line */}
      <line
        x1={pos.x}
        y1={pos.y}
        x2={labelX}
        y2={labelY + boxHeight / 2}
        stroke={color}
        strokeWidth={s.connectorWidth}
        strokeDasharray={s.connectorDash}
        opacity={opacity * 0.5}
      />
      {/* Target dot */}
      <circle cx={pos.x} cy={pos.y} r={3} fill={color} opacity={opacity} />
      {/* Label box */}
      <rect
        x={labelX - 2}
        y={labelY}
        width={boxWidth}
        height={boxHeight}
        rx={s.borderRadius}
        fill={s.bgColor}
        stroke={s.borderColor}
        strokeWidth={0.5}
        opacity={opacity}
      />
      <text
        x={labelX + s.padding.x - 2}
        y={labelY + s.padding.y + 10}
        fontSize={s.titleFontSize}
        fontFamily={s.fontFamily}
        fontWeight={s.fontWeight}
        fill={color}
      >
        {title}
      </text>
      {subtitle && (
        <text
          x={labelX + s.padding.x - 2}
          y={labelY + s.padding.y + 24}
          fontSize={s.subtitleFontSize}
          fontFamily={s.fontFamily}
          fontWeight={400}
          fill="#8c8c8c"
        >
          {subtitle}
        </text>
      )}
    </g>
  );

  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }}>
      {animate ? (
        <motion.g
          variants={calloutVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
        >
          {content}
        </motion.g>
      ) : (
        content
      )}
      {isSelected && <SelectionRing cx={pos.x} cy={pos.y} r={8} />}
    </g>
  );
}

/* ---- Shape ---- */

function ShapeRenderer({
  annotation,
  resolver,
  color,
  opacity,
  animate,
  isSelected,
  onClick,
}: {
  annotation: ShapeAnnotation;
  resolver: CoordinateResolver;
  color: string;
  opacity: number;
  animate: boolean;
  isSelected?: boolean;
  onClick: (e: React.MouseEvent) => void;
}) {
  const inView = useChartInView();
  const pos = resolveShapePosition(annotation, resolver);
  if (!pos) return null;

  const fillOpacity = annotation.fillOpacity ?? annotationStyles.shape.fillOpacity;
  const sw = annotation.strokeWidth ?? annotationStyles.shape.strokeWidth;
  const dash = annotation.strokeDasharray ?? annotationStyles.shape.strokeDasharray;
  const fill = annotation.fill ?? color;

  let shapeEl: React.ReactNode;

  if (annotation.shape === 'circle') {
    const r = annotation.radiusPx ?? 20;
    shapeEl = (
      <circle
        cx={pos.x}
        cy={pos.y}
        r={r}
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={color}
        strokeWidth={sw}
        strokeDasharray={dash}
        opacity={opacity}
      />
    );
  } else {
    const w = annotation.widthPx ?? 40;
    const h = annotation.heightPx ?? 30;
    shapeEl = (
      <rect
        x={pos.x - w / 2}
        y={pos.y - h / 2}
        width={w}
        height={h}
        rx={4}
        fill={fill}
        fillOpacity={fillOpacity}
        stroke={color}
        strokeWidth={sw}
        strokeDasharray={dash}
        opacity={opacity}
      />
    );
  }

  return (
    <g onClick={onClick} style={{ cursor: 'pointer' }}>
      {animate ? (
        <motion.g
          variants={shapeFadeVariants}
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
        >
          {shapeEl}
        </motion.g>
      ) : (
        shapeEl
      )}
      {annotation.label && (
        <AnnotationLabel
          x={pos.x}
          y={pos.y - (annotation.radiusPx ?? annotation.heightPx ?? 30) / 2 - 8}
          text={annotation.label}
          color={color}
          animate={animate}
        />
      )}
      {isSelected && <SelectionRing cx={pos.x} cy={pos.y} r={(annotation.radiusPx ?? 20) + 4} />}
    </g>
  );
}

/* ---- Shared components ---- */

function AnnotationLabel({
  x,
  y,
  text,
  color,
  animate,
}: {
  x: number;
  y: number;
  text: string;
  color: string;
  animate: boolean;
}) {
  const inView = useChartInView();
  const s = annotationStyles.label;
  const textWidth = text.length * 6.5 + s.bgPadding.x * 2;
  const textHeight = s.fontSize + s.bgPadding.y * 2;

  const content = (
    <g pointerEvents="none">
      <rect
        x={x - textWidth / 2}
        y={y - textHeight / 2}
        width={textWidth}
        height={textHeight}
        rx={s.bgRadius}
        fill={s.bgColor}
      />
      <text
        x={x}
        y={y}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={s.fontSize}
        fontFamily={s.fontFamily}
        fontWeight={s.fontWeight}
        fill={color}
      >
        {text}
      </text>
    </g>
  );

  if (animate) {
    return (
      <motion.g
        variants={calloutVariants}
        initial="hidden"
        animate={inView ? 'visible' : 'hidden'}
      >
        {content}
      </motion.g>
    );
  }
  return content;
}

function SelectionRing({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const s = annotationStyles.selection;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={r}
      fill="none"
      stroke={s.stroke}
      strokeWidth={s.strokeWidth}
      strokeDasharray={s.strokeDasharray}
      pointerEvents="none"
    />
  );
}
