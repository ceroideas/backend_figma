export interface ExportHeader {
  title: string;
  subtitle?: string;
  fontFamily?: string;
  titleColor?: string;
  subtitleColor?: string;
  accentColor?: string;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** SVG-relevant CSS properties to inline for standalone rendering */
const SVG_STYLE_PROPS = [
  'fill', 'fill-opacity', 'fill-rule',
  'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray',
  'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin',
  'opacity', 'visibility', 'display',
  'font-family', 'font-size', 'font-weight', 'font-style',
  'text-anchor', 'dominant-baseline', 'letter-spacing',
  'color', 'clip-rule',
];

/**
 * Walk original and cloned trees in parallel, inlining computed styles
 * from the original (which is in the DOM) onto the clone (which isn't).
 */
export function inlineStylesForExport(original: Element, clone: Element) {
  inlineStyles(original, clone);
}

function inlineStyles(original: Element, clone: Element) {
  const computed = window.getComputedStyle(original);
  const el = clone as HTMLElement;
  for (const prop of SVG_STYLE_PROPS) {
    const val = computed.getPropertyValue(prop);
    if (prop === 'display') {
      if (val) el.style.setProperty(prop, val);
      continue;
    }
    if (val && val !== 'none' && val !== 'normal' && val !== 'visible' && val !== 'inherit') {
      el.style.setProperty(prop, val);
    }
    // Always inline fill and stroke even if 'none' — prevents browser defaults
    if ((prop === 'fill' || prop === 'stroke') && val) {
      el.style.setProperty(prop, val);
    }
  }
  const origChildren = original.children;
  const cloneChildren = clone.children;
  const len = Math.min(origChildren.length, cloneChildren.length);
  for (let i = 0; i < len; i++) {
    inlineStyles(origChildren[i], cloneChildren[i]);
  }
}

/**
 * Extract legend items from HTML legend buttons and render them as SVG
 * elements appended to a clone of the chart SVG. Returns a new synthetic
 * SVG element (not attached to the DOM) that includes the legend.
 */
export function bakeLegendIntoSvg(
  svgElement: SVGSVGElement,
  legendButtons: NodeListOf<Element>,
  colors?: { labelColor?: string; fallbackSwatchColor?: string },
): SVGSVGElement {
  const labelColor = colors?.labelColor ?? '#6b6b7b';
  const fallbackSwatchColor = colors?.fallbackSwatchColor ?? '#999';
  const svgClone = svgElement.cloneNode(true) as SVGSVGElement;
  inlineStyles(svgElement, svgClone);

  // Extract legend items from the DOM
  const items: { label: string; color: string; visible: boolean }[] = [];
  legendButtons.forEach((btn) => {
    const label = btn.querySelector('span')?.textContent?.trim() || '';
    // The swatch color can be on a <div> or <svg> child — read the first
    // colored element's background or fill.
    const swatch = btn.firstElementChild as HTMLElement | null;
    let color = fallbackSwatchColor;
    if (swatch) {
      const bg = window.getComputedStyle(swatch).backgroundColor;
      const fill = window.getComputedStyle(swatch).fill;
      // backgroundColor is usually set for div-based swatches
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        color = bg;
      } else if (fill && fill !== 'none') {
        color = fill;
      }
      // Also check inline style
      if (swatch.style.backgroundColor) color = swatch.style.backgroundColor;
      if (swatch.style.background) color = swatch.style.background;
    }
    const visible = (btn as HTMLElement).style.opacity !== '0.4';
    if (label) items.push({ label, color, visible });
  });

  if (items.length === 0) return svgClone;

  // Determine legend position: if legend buttons are in a flex-row sibling,
  // place on the right. Otherwise, place at the bottom.
  const legendParent = legendButtons[0].parentElement;
  const isRightLegend = legendParent &&
    window.getComputedStyle(legendParent).flexDirection === 'column';

  const chartW = parseFloat(svgClone.getAttribute('width') || '600');
  const chartH = parseFloat(svgClone.getAttribute('height') || '400');

  const legendGroup = document.createElementNS(SVG_NS, 'g');
  const font = "'Inter', system-ui, -apple-system, sans-serif";
  const swatchSize = 10;
  const rowHeight = 18;
  const labelGap = 6;

  if (isRightLegend) {
    // Right-side legend
    const legendX = chartW + 12;
    const legendY = 32;
    let maxLabelWidth = 0;

    items.forEach((item, i) => {
      const y = legendY + i * rowHeight;

      // Color swatch
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(legendX));
      rect.setAttribute('y', String(y));
      rect.setAttribute('width', String(swatchSize));
      rect.setAttribute('height', String(swatchSize));
      rect.setAttribute('rx', '2');
      rect.setAttribute('fill', item.color);
      if (!item.visible) rect.setAttribute('opacity', '0.4');
      legendGroup.appendChild(rect);

      // Label
      const text = document.createElementNS(SVG_NS, 'text');
      text.setAttribute('x', String(legendX + swatchSize + labelGap));
      text.setAttribute('y', String(y + swatchSize - 1));
      text.setAttribute('font-family', font);
      text.setAttribute('font-size', '11');
      text.setAttribute('fill', labelColor);
      if (!item.visible) {
        text.setAttribute('opacity', '0.4');
        text.setAttribute('text-decoration', 'line-through');
      }
      text.textContent = item.label;
      legendGroup.appendChild(text);

      // Estimate label width for sizing
      const estWidth = item.label.length * 6.5;
      if (estWidth > maxLabelWidth) maxLabelWidth = estWidth;
    });

    const legendWidth = swatchSize + labelGap + maxLabelWidth + 16;
    const newWidth = chartW + legendWidth;
    svgClone.setAttribute('width', String(newWidth));
    const vb = svgClone.getAttribute('viewBox');
    if (vb) {
      const parts = vb.split(/[\s,]+/);
      if (parts.length >= 4) {
        parts[2] = String(newWidth);
        svgClone.setAttribute('viewBox', parts.join(' '));
      }
    }
  } else {
    // Bottom legend (horizontal)
    const legendY = chartH + 8;
    let x = 12;
    const rowY = legendY + swatchSize;

    items.forEach((item) => {
      // Color swatch
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(x));
      rect.setAttribute('y', String(legendY));
      rect.setAttribute('width', String(swatchSize));
      rect.setAttribute('height', String(swatchSize));
      rect.setAttribute('rx', '2');
      rect.setAttribute('fill', item.color);
      if (!item.visible) rect.setAttribute('opacity', '0.4');
      legendGroup.appendChild(rect);

      // Label
      const text = document.createElementNS(SVG_NS, 'text');
      text.setAttribute('x', String(x + swatchSize + labelGap));
      text.setAttribute('y', String(rowY));
      text.setAttribute('font-family', font);
      text.setAttribute('font-size', '11');
      text.setAttribute('fill', labelColor);
      if (!item.visible) {
        text.setAttribute('opacity', '0.4');
        text.setAttribute('text-decoration', 'line-through');
      }
      text.textContent = item.label;
      legendGroup.appendChild(text);

      x += swatchSize + labelGap + item.label.length * 6.5 + 16;
    });

    const newHeight = chartH + rowHeight + 16;
    svgClone.setAttribute('height', String(newHeight));
    const vb = svgClone.getAttribute('viewBox');
    if (vb) {
      const parts = vb.split(/[\s,]+/);
      if (parts.length >= 4) {
        parts[3] = String(newHeight);
        svgClone.setAttribute('viewBox', parts.join(' '));
      }
    }
  }

  svgClone.appendChild(legendGroup);
  return svgClone;
}

export function exportSvg(
  svgElement: SVGSVGElement,
  filename: string,
  header?: ExportHeader,
) {
  // If the SVG is detached from the DOM (composite from bakeLegendIntoSvg),
  // styles are already inlined — just clone it. Otherwise, inline from the live DOM.
  const isInDom = svgElement.isConnected;
  const svgClone = svgElement.cloneNode(true) as SVGSVGElement;
  if (isInDom) {
    inlineStyles(svgElement, svgClone);
  }

  // Add header elements if provided
  if (header) {
    const padding = 20;
    const accentH = 4;
    const titleH = 22;
    const subtitleH = header.subtitle ? 20 : 0;
    const headerHeight = accentH + padding + titleH + subtitleH + 12;
    const font = header.fontFamily || 'system-ui, -apple-system, sans-serif';

    // Read original dimensions
    const origWidth = parseFloat(svgClone.getAttribute('width') || '600');
    const origHeight = parseFloat(svgClone.getAttribute('height') || '400');

    // Expand SVG height
    svgClone.setAttribute('height', String(origHeight + headerHeight));
    const vb = svgClone.getAttribute('viewBox');
    if (vb) {
      const parts = vb.split(/[\s,]+/);
      if (parts.length >= 4) {
        parts[3] = String(parseFloat(parts[3]) + headerHeight);
        svgClone.setAttribute('viewBox', parts.join(' '));
      }
    }

    // Wrap existing content in a <g> shifted down
    const contentGroup = document.createElementNS(SVG_NS, 'g');
    contentGroup.setAttribute('transform', `translate(0, ${headerHeight})`);
    while (svgClone.firstChild) {
      contentGroup.appendChild(svgClone.firstChild);
    }
    svgClone.appendChild(contentGroup);

    // Accent bar
    const accentRect = document.createElementNS(SVG_NS, 'rect');
    accentRect.setAttribute('x', '0');
    accentRect.setAttribute('y', '0');
    accentRect.setAttribute('width', String(origWidth));
    accentRect.setAttribute('height', String(accentH));
    accentRect.setAttribute('fill', header.accentColor || '#c0392b');
    svgClone.insertBefore(accentRect, contentGroup);

    // Title
    let y = accentH + padding + 16; // baseline position
    const titleEl = document.createElementNS(SVG_NS, 'text');
    titleEl.setAttribute('x', String(padding));
    titleEl.setAttribute('y', String(y));
    titleEl.setAttribute('font-family', font);
    titleEl.setAttribute('font-size', '18');
    titleEl.setAttribute('font-weight', '700');
    titleEl.setAttribute('fill', header.titleColor || '#1a1a2e');
    titleEl.textContent = header.title;
    svgClone.insertBefore(titleEl, contentGroup);

    // Subtitle
    if (header.subtitle) {
      y += 20;
      const subEl = document.createElementNS(SVG_NS, 'text');
      subEl.setAttribute('x', String(padding));
      subEl.setAttribute('y', String(y));
      subEl.setAttribute('font-family', font);
      subEl.setAttribute('font-size', '13');
      subEl.setAttribute('fill', header.subtitleColor || '#6b6b7b');
      subEl.textContent = header.subtitle;
      svgClone.insertBefore(subEl, contentGroup);
    }
  }

  const svgData = new XMLSerializer().serializeToString(svgClone);
  const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${filename}.svg`;
  a.click();
  URL.revokeObjectURL(a.href);
}
