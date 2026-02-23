import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { useTheme } from '@core/theme';
import { createMermaidConfig } from './mermaidTheme';

interface MermaidDiagramProps {
  chart: string;
}

let idCounter = 0;

/** Infer a human-readable diagram type from the mermaid source. */
function inferDiagramLabel(src: string): string {
  const first = src.trim().split(/[\s\n{;]/)[0].toLowerCase();
  const map: Record<string, string> = {
    graph: 'Flowchart',
    flowchart: 'Flowchart',
    sequencediagram: 'Sequence Diagram',
    sequence: 'Sequence Diagram',
    classdiagram: 'Class Diagram',
    class: 'Class Diagram',
    statediagram: 'State Diagram',
    'statediagram-v2': 'State Diagram',
    erdiagram: 'ER Diagram',
    gantt: 'Gantt Chart',
    pie: 'Pie Chart',
    journey: 'User Journey',
    gitgraph: 'Git Graph',
    mindmap: 'Mind Map',
    timeline: 'Timeline',
    quadrantchart: 'Quadrant Chart',
    'xychart-beta': 'XY Chart',
    sankey: 'Sankey Diagram',
    block: 'Block Diagram',
    'block-beta': 'Block Diagram',
    architecture: 'Architecture Diagram',
    kanban: 'Kanban Board',
    packet: 'Packet Diagram',
    c4context: 'C4 Context',
    c4container: 'C4 Container',
    c4component: 'C4 Component',
    c4deployment: 'C4 Deployment',
    c4dynamic: 'C4 Dynamic',
    requirementdiagram: 'Requirement Diagram',
    zenuml: 'ZenUML',
  };
  return map[first] || 'Diagram';
}

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const { tokens } = useTheme();
  const [svg, setSvg] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const idRef = useRef(`mmd-${Date.now()}-${idCounter++}`);

  const diagramLabel = inferDiagramLabel(chart);

  // Debounce rendering to avoid flooding errors during AI streaming.
  // While the AI streams a mermaid block token-by-token, each partial
  // diagram would fail to parse.  Wait for content to stabilize.
  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(async () => {
      const config = createMermaidConfig(tokens);
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        ...config,
      });

      try {
        const uid = `${idRef.current}-${Date.now()}`;
        const { svg: rendered } = await mermaid.render(uid, chart.trim());
        if (!cancelled) {
          setSvg(rendered);
          setError(null);
        }
      } catch (e) {
        if (!cancelled) {
          setError('Could not render diagram');
          console.warn('Mermaid render error:', e);
        }
      }
    }, 400);

    return () => { cancelled = true; clearTimeout(timer); };
  }, [chart, tokens]);

  // --- Card wrapper (matches ChartTool card in ToolRenderer.tsx) ---

  if (error) {
    return (
      <div style={{
        marginTop: 8,
        background: tokens.colors.surface,
        border: `1px solid ${tokens.colors.borderLight}`,
        boxShadow: tokens.shadows.card,
        overflow: 'hidden',
      }}>
        <div style={{ height: 4, background: tokens.colors.textMuted, width: '100%' }} />
        <div style={{ padding: '10px 16px 0' }}>
          <h3 style={{
            fontSize: 18, fontWeight: 700, color: tokens.colors.textPrimary,
            fontFamily: tokens.fonts.ui, lineHeight: 1.2, letterSpacing: '-0.015em', margin: 0,
          }}>
            {diagramLabel}
          </h3>
        </div>
        <div style={{ padding: '8px 16px 12px' }}>
          <pre style={{
            background: tokens.colors.surfaceAlt,
            padding: 12,
            borderRadius: 2,
            fontSize: 12,
            color: tokens.colors.textSecondary,
            overflow: 'auto',
            whiteSpace: 'pre-wrap',
            margin: 0,
          }}>
            {chart}
          </pre>
        </div>
        <div style={{
          padding: '0 16px 10px', fontSize: 11, color: tokens.colors.negative, lineHeight: 1.4,
          borderTop: `1px solid ${tokens.colors.borderLight}`, paddingTop: 8,
        }}>
          Could not render this diagram. Showing raw syntax.
        </div>
      </div>
    );
  }

  return (
    <div style={{
      marginTop: 8,
      background: tokens.colors.surface,
      border: `1px solid ${tokens.colors.borderLight}`,
      boxShadow: tokens.shadows.card,
      overflow: 'hidden',
    }}>
      {/* Accent rule — same as chart cards */}
      <div style={{ height: 4, background: tokens.colors.accent, width: '100%' }} />

      {/* Title */}
      <div style={{ padding: '10px 16px 0' }}>
        <h3 style={{
          fontSize: 18, fontWeight: 700, color: tokens.colors.textPrimary,
          fontFamily: tokens.fonts.ui, lineHeight: 1.2, letterSpacing: '-0.015em', margin: 0,
        }}>
          {diagramLabel}
        </h3>
      </div>

      {/* Diagram SVG */}
      <div
        style={{
          padding: '8px 16px 12px',
          overflow: 'auto',
          display: 'flex',
          justifyContent: 'center',
        }}
        dangerouslySetInnerHTML={svg ? { __html: svg } : undefined}
      />

      {/* Footer */}
      <div style={{
        padding: '0 16px 10px', fontSize: 11, color: tokens.colors.textMuted, lineHeight: 1.4,
        borderTop: `1px solid ${tokens.colors.borderLight}`, paddingTop: 8,
      }}>
        Generated with Mermaid
      </div>
    </div>
  );
}
