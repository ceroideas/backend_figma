import React from 'react';
import type { Annotation, AnnotationLayerProps, AnnotationType } from '../../types/annotation';
import { isAnnotationVisible } from '../../annotations/annotationUtils';
import { generateAnnotationId } from '../../annotations/annotationUtils';
import { AnnotationRenderer } from './AnnotationRenderer';
import { useAnnotationCreation } from '../card/AnnotationContext';
import { annotationStyles } from './AnnotationRenderer.styles';

function createAnnotationAtPosition(
  type: AnnotationType,
  dataX: string | number,
  dataY: number,
  usePixel: boolean,
): Annotation {
  const id = generateAnnotationId(type);
  const coordSystem = usePixel ? ('pixel' as const) : undefined;
  const color = annotationStyles.defaultColor;

  switch (type) {
    case 'point':
      return {
        id, type: 'point', x: dataX, y: dataY, marker: 'circle',
        markerSize: 10, connector: true, label: 'Point', color, coordSystem,
        labelOffset: [0, -20],
      };
    case 'line':
      return {
        id, type: 'line', orientation: 'horizontal', value: dataY,
        label: 'Reference', color, coordSystem,
      };
    case 'range':
      return {
        id, type: 'range', orientation: 'horizontal',
        from: usePixel ? Math.max(0, dataY - 0.08) : dataY * 0.92,
        to: usePixel ? Math.min(1, dataY + 0.08) : dataY * 1.08,
        label: 'Range', color, coordSystem,
      };
    case 'callout':
      return {
        id, type: 'callout', x: dataX, y: dataY,
        title: 'Note', subtitle: '', color, coordSystem,
        labelOffset: [16, -32],
      };
    case 'shape':
      return {
        id, type: 'shape', shape: 'circle', x: dataX, y: dataY,
        radiusPx: 24, color, coordSystem,
      };
  }
}

export function AnnotationLayer({
  annotations,
  resolver,
  animate = true,
  editorActive,
  selectedId,
  onSelect,
}: AnnotationLayerProps) {
  const ctx = useAnnotationCreation();

  const handleCreateClick = (e: React.MouseEvent<SVGRectElement>) => {
    if (!ctx?.creatingType) return;
    e.stopPropagation();

    // Get click position in local SVG group coordinate space
    const rect = e.currentTarget;
    const svg = rect.ownerSVGElement;
    if (!svg) return;

    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const ctm = rect.getScreenCTM()?.inverse();
    if (!ctm) return;
    const local = pt.matrixTransform(ctm);

    // Clamp to inner dimensions
    const px = Math.max(0, Math.min(local.x, resolver.innerWidth));
    const py = Math.max(0, Math.min(local.y, resolver.innerHeight));

    // Convert to data coords if reverse functions available, otherwise use pixel fractions
    const hasReverse = resolver.reverseX && resolver.reverseY;
    let dataX: string | number;
    let dataY: number;

    if (hasReverse) {
      const rx = resolver.reverseX!(px);
      const ry = resolver.reverseY!(py);
      if (rx == null || ry == null) return;
      dataX = rx;
      dataY = ry;
    } else {
      dataX = px / resolver.innerWidth;
      dataY = py / resolver.innerHeight;
    }

    const ann = createAnnotationAtPosition(ctx.creatingType, dataX, dataY, !hasReverse);
    ctx.onCreate(ann);
  };

  const handleOverlaySelect = (e: React.MouseEvent<SVGRectElement>) => {
    // Click on empty area while not creating → deselect
    if (!ctx?.creatingType) {
      e.stopPropagation();
      onSelect?.(null);
    }
  };

  const handleAnnotationSelect = (id: string, e?: React.MouseEvent) => {
    if (!e) {
      onSelect?.(id);
      return;
    }
    // Compute position relative to the chart container for editor positioning
    const svg = (e.target as SVGElement).ownerSVGElement;
    if (svg) {
      const svgRect = svg.getBoundingClientRect();
      onSelect?.(id, { x: e.clientX - svgRect.left, y: e.clientY - svgRect.top });
    } else {
      onSelect?.(id);
    }
  };

  if (!annotations || annotations.length === 0) {
    // Even with no annotations, render overlay if in creation mode
    if (editorActive && ctx?.creatingType) {
      return (
        <g className="annotation-layer" pointerEvents="all">
          <rect
            x={0} y={0}
            width={resolver.innerWidth}
            height={resolver.innerHeight}
            fill="transparent"
            style={{ cursor: 'crosshair' }}
            onClick={handleCreateClick}
          />
        </g>
      );
    }
    return null;
  }

  const visible = annotations.filter(isAnnotationVisible);

  return (
    <g className="annotation-layer" pointerEvents={editorActive ? 'all' : 'none'}>
      {/* Click overlay for creation or deselection */}
      {editorActive && (
        <rect
          x={0} y={0}
          width={resolver.innerWidth}
          height={resolver.innerHeight}
          fill="transparent"
          style={{ cursor: ctx?.creatingType ? 'crosshair' : 'default' }}
          onClick={ctx?.creatingType ? handleCreateClick : handleOverlaySelect}
        />
      )}

      {/* Existing annotations rendered on top */}
      {visible.map((ann) => (
        <AnnotationRenderer
          key={ann.id}
          annotation={ann}
          resolver={resolver}
          animate={animate}
          isSelected={selectedId === ann.id}
          onSelect={editorActive ? handleAnnotationSelect : undefined}
        />
      ))}
    </g>
  );
}
