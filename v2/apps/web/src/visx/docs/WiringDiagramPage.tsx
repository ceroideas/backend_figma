import React, { useState, useRef, useCallback } from 'react';
import { ds, cardStyle, badgeStyle, expandPanelStyle } from './docs.styles';
import { DocsShell } from './DocsShell';
import {
  NODES, EDGES, NODE_DETAILS, RENDER_PIPELINE, CANVAS,
  type WiringNode, type WiringEdge,
} from './wiring.data';

/* ═══════════════════ SVG Helpers ═══════════════════ */

function getNodeCenter(node: WiringNode) {
  return { x: node.x + node.width / 2, y: node.y + node.height / 2 };
}

function getEdgeEndpoints(edge: WiringEdge) {
  const from = NODES.find((n) => n.id === edge.from)!;
  const to = NODES.find((n) => n.id === edge.to)!;
  const fc = getNodeCenter(from);
  const tc = getNodeCenter(to);

  // Connect from right edge of source to left edge of target
  let x1 = from.x + from.width;
  let y1 = fc.y;
  let x2 = to.x;
  let y2 = tc.y;

  // If target is to the left (e.g. meta → registry), connect bottom→top
  if (tc.x < fc.x) {
    x1 = fc.x;
    y1 = from.y + from.height;
    x2 = tc.x;
    y2 = to.y;
  }

  return { x1, y1, x2, y2 };
}

function edgePath(edge: WiringEdge): string {
  const { x1, y1, x2, y2 } = getEdgeEndpoints(edge);
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

/* ═══════════════════ Chevron Icon ═══════════════════ */

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width={14}
      height={14}
      viewBox="0 0 14 14"
      style={{
        transform: open ? 'rotate(90deg)' : 'rotate(0deg)',
        transition: `transform ${ds.transition.fast}`,
        flexShrink: 0,
      }}
    >
      <path d="M5 3l4 4-4 4" fill="none" stroke={ds.textDim} strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  );
}

/* ═══════════════════ Copy Snippet ═══════════════════ */

function CopySnippet({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div style={{ position: 'relative', marginTop: label ? 12 : 4 }}>
      {label && (
        <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>
          {label}
        </div>
      )}
      <div style={{
        background: ds.codeBg,
        border: `1px solid ${ds.codeBorder}`,
        borderRadius: 8,
        padding: '14px 18px',
        fontFamily: ds.fontCode,
        fontSize: 12,
        lineHeight: 1.6,
        color: '#1a1a1a',
        overflowX: 'auto',
        whiteSpace: 'pre',
      }}>
        {code}
      </div>
      <button
        onClick={() => {
          navigator.clipboard.writeText(code);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        style={{
          position: 'absolute',
          top: label ? 28 : 8,
          right: 8,
          padding: '3px 8px',
          fontSize: 10,
          fontWeight: 600,
          fontFamily: ds.fontCode,
          color: copied ? ds.accent : ds.textDim,
          background: ds.surface,
          border: `1px solid ${ds.border}`,
          borderRadius: 4,
          cursor: 'pointer',
        }}
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

/* ═══════════════════ SVG Diagram ═══════════════════ */

function WiringDiagram({
  hoveredNode,
  onHover,
  onClick,
}: {
  hoveredNode: string | null;
  onHover: (id: string | null) => void;
  onClick: (id: string) => void;
}) {
  const connectedEdges = hoveredNode
    ? EDGES.filter((e) => e.from === hoveredNode || e.to === hoveredNode)
    : [];
  const connectedNodeIds = new Set(
    connectedEdges.flatMap((e) => [e.from, e.to]),
  );

  const categoryBg: Record<string, string> = {
    'shared-system': '#014d6408',
    'chart-file': '#d4a34008',
    'output': '#e3120b08',
  };

  return (
    <div style={{
      background: ds.surface,
      border: `1px solid ${ds.border}`,
      borderRadius: ds.cardRadius,
      padding: 20,
      overflow: 'auto',
      marginBottom: 40,
    }}>
      <svg
        viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
        style={{ width: '100%', maxWidth: CANVAS.width, height: 'auto', display: 'block', margin: '0 auto' }}
      >
        {/* Background zones */}
        <rect x={5} y={5} width={165} height={CANVAS.height - 10} rx={8}
          fill={categoryBg['shared-system']} stroke="#014d6420" strokeWidth={1} strokeDasharray="4,4" />
        <rect x={225} y={5} width={170} height={CANVAS.height - 10} rx={8}
          fill={categoryBg['chart-file']} stroke="#d4a34020" strokeWidth={1} strokeDasharray="4,4" />
        <rect x={725} y={85} width={155} height={290} rx={8}
          fill={categoryBg['output']} stroke="#e3120b20" strokeWidth={1} strokeDasharray="4,4" />

        {/* Zone labels */}
        <text x={87} y={CANVAS.height - 12} textAnchor="middle" fontSize={10} fill={ds.textDim} fontFamily={ds.fontBody} fontWeight={600} letterSpacing="0.06em">
          SHARED SYSTEMS
        </text>
        <text x={310} y={CANVAS.height - 12} textAnchor="middle" fontSize={10} fill={ds.textDim} fontFamily={ds.fontBody} fontWeight={600} letterSpacing="0.06em">
          CHART FILES
        </text>
        <text x={802} y={CANVAS.height - 12} textAnchor="middle" fontSize={10} fill={ds.textDim} fontFamily={ds.fontBody} fontWeight={600} letterSpacing="0.06em">
          OUTPUT
        </text>

        {/* Arrow marker */}
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX={9} refY={5}
            markerWidth={7} markerHeight={7} orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={ds.textDim} />
          </marker>
          <marker id="arrow-active" viewBox="0 0 10 10" refX={9} refY={5}
            markerWidth={7} markerHeight={7} orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={ds.accent} />
          </marker>
        </defs>

        {/* Edges */}
        {EDGES.map((edge, i) => {
          const isHighlighted = connectedEdges.includes(edge);
          const { x1, y1, x2, y2 } = getEdgeEndpoints(edge);
          const mid = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 8 };
          return (
            <g key={i}>
              <path
                d={edgePath(edge)}
                fill="none"
                stroke={isHighlighted ? ds.accent : '#c0c0c0'}
                strokeWidth={isHighlighted ? 2 : 1.2}
                strokeDasharray={edge.dashed ? '6,4' : undefined}
                markerEnd={isHighlighted ? 'url(#arrow-active)' : 'url(#arrow)'}
                style={{ transition: `all ${ds.transition.fast}` }}
              />
              {edge.label && (
                <text x={mid.x} y={mid.y} textAnchor="middle" fontSize={9}
                  fill={isHighlighted ? ds.accent : ds.textDim}
                  fontFamily={ds.fontCode} fontWeight={500}
                  style={{ transition: `fill ${ds.transition.fast}` }}
                >
                  {edge.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {NODES.map((node) => {
          const isHovered = hoveredNode === node.id;
          const isConnected = connectedNodeIds.has(node.id);
          const dimmed = hoveredNode !== null && !isHovered && !isConnected;

          return (
            <g
              key={node.id}
              onMouseEnter={() => onHover(node.id)}
              onMouseLeave={() => onHover(null)}
              onClick={() => onClick(node.id)}
              style={{ cursor: 'pointer' }}
            >
              <rect
                x={node.x}
                y={node.y}
                width={node.width}
                height={node.height}
                rx={6}
                fill={isHovered ? node.color + '18' : ds.surface}
                stroke={isHovered ? node.color : dimmed ? '#ddd' : '#ccc'}
                strokeWidth={isHovered ? 2 : 1}
                style={{ transition: `all ${ds.transition.fast}` }}
              />
              {/* Color accent bar */}
              <rect
                x={node.x}
                y={node.y}
                width={4}
                height={node.height}
                rx={2}
                fill={dimmed ? '#ddd' : node.color}
                style={{ transition: `fill ${ds.transition.fast}` }}
              />
              <text
                x={node.x + 14}
                y={node.y + (node.height > 80 ? 30 : 22)}
                fontSize={12}
                fontWeight={600}
                fontFamily={ds.fontCode}
                fill={dimmed ? ds.textDim : '#1a1a1a'}
                style={{ transition: `fill ${ds.transition.fast}` }}
              >
                {node.label}
              </text>
              <text
                x={node.x + 14}
                y={node.y + (node.height > 80 ? 48 : 38)}
                fontSize={10}
                fontFamily={ds.fontBody}
                fill={dimmed ? '#ccc' : ds.textDim}
                style={{ transition: `fill ${ds.transition.fast}` }}
              >
                {node.sublabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* ═══════════════════ Detail Card ═══════════════════ */

function DetailCard({ detail, isOpen, onToggle }: {
  detail: (typeof NODE_DETAILS)[number];
  isOpen: boolean;
  onToggle: () => void;
}) {
  const node = NODES.find((n) => n.id === detail.id);
  const color = node?.color ?? ds.accent;

  return (
    <div>
      <div onClick={onToggle} style={cardStyle(isOpen)}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <ChevronIcon open={isOpen} />
          <span style={{
            width: 4,
            height: 24,
            borderRadius: 2,
            background: color,
            flexShrink: 0,
          }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 600, color: ds.text }}>{detail.title}</div>
            <div style={{ fontSize: 12, color: ds.textMuted, marginTop: 2 }}>{detail.description}</div>
          </div>
          <span style={badgeStyle(color)}>{node?.category === 'chart-file' ? 'chart' : node?.category === 'shared-system' ? 'shared' : 'output'}</span>
        </div>
      </div>
      <div style={expandPanelStyle(isOpen)}>
        <div style={{ padding: '16px 24px 8px' }}>
          {/* Exports */}
          {detail.exports.length > 0 && (
            <>
              <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>
                Exports
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
                {detail.exports.map((exp) => (
                  <code key={exp} style={{
                    fontFamily: ds.fontCode,
                    fontSize: 11,
                    padding: '2px 6px',
                    background: ds.codeBg,
                    border: `1px solid ${ds.codeBorder}`,
                    borderRadius: 3,
                    color: '#1a1a1a',
                  }}>
                    {exp}
                  </code>
                ))}
              </div>
            </>
          )}

          {/* Pattern */}
          <div style={{ fontSize: 11, fontWeight: 600, color: ds.textDim, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>
            Pattern
          </div>
          <div style={{ fontSize: 13, color: ds.textMuted, marginBottom: 12 }}>{detail.pattern}</div>

          {/* Code example */}
          <CopySnippet code={detail.code} label="Example" />
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ Pipeline Section ═══════════════════ */

function PipelineSection() {
  return (
    <div style={{ marginTop: 48 }}>
      <h2 style={{
        fontSize: 18,
        fontWeight: 700,
        color: ds.text,
        fontFamily: ds.fontBody,
        letterSpacing: '-0.01em',
        marginBottom: 8,
      }}>
        Render Pipeline
      </h2>
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, maxWidth: 640, margin: '0 0 24px' }}>
        How a chart goes from data to pixels. These 5 steps happen on every render.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {RENDER_PIPELINE.map((step) => (
          <div key={step.number} style={{
            display: 'flex',
            gap: 16,
            alignItems: 'flex-start',
            padding: '16px 20px',
            background: ds.surface,
            border: `1px solid ${ds.border}`,
            borderRadius: ds.cardRadius,
          }}>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: ds.accent + '14',
              color: ds.accent,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 13,
              fontWeight: 700,
              fontFamily: ds.fontCode,
              flexShrink: 0,
            }}>
              {step.number}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: ds.text, marginBottom: 4 }}>{step.label}</div>
              <div style={{ fontSize: 13, color: ds.textMuted, lineHeight: 1.5, marginBottom: 8 }}>{step.desc}</div>
              <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                {step.files.map((f) => (
                  <code key={f} style={{
                    fontFamily: ds.fontCode,
                    fontSize: 10,
                    padding: '1px 6px',
                    background: ds.codeBg,
                    border: `1px solid ${ds.codeBorder}`,
                    borderRadius: 3,
                    color: ds.textDim,
                  }}>
                    {f}
                  </code>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════ Main Page ═══════════════════ */

export function WiringDiagramPage() {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const detailRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const handleNodeClick = useCallback((id: string) => {
    setExpandedCard((prev) => (prev === id ? null : id));
    // Scroll to the detail card
    setTimeout(() => {
      detailRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  }, []);

  return (
    <DocsShell activePage="/docs/wiring">
      {/* Page header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{
          fontSize: 24,
          fontWeight: 700,
          color: ds.text,
          fontFamily: ds.fontBody,
          letterSpacing: '-0.02em',
          marginBottom: 8,
        }}>
          Component Wiring
        </h1>
        <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, maxWidth: 640, margin: 0 }}>
          How the 6 files per chart component connect to each other and to shared systems.
          Hover nodes to highlight connections. Click to see details.
        </p>
      </div>

      {/* Interactive SVG Diagram */}
      <WiringDiagram
        hoveredNode={hoveredNode}
        onHover={setHoveredNode}
        onClick={handleNodeClick}
      />

      {/* Detail Cards */}
      <h2 style={{
        fontSize: 18,
        fontWeight: 700,
        color: ds.text,
        fontFamily: ds.fontBody,
        letterSpacing: '-0.01em',
        marginBottom: 8,
      }}>
        File Reference
      </h2>
      <p style={{ fontSize: 14, color: ds.textMuted, lineHeight: 1.6, maxWidth: 640, margin: '0 0 24px' }}>
        What each file does, what it exports, and how to create one.
      </p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {NODE_DETAILS.map((detail) => (
          <div key={detail.id} ref={(el) => { detailRefs.current[detail.id] = el; }}>
            <DetailCard
              detail={detail}
              isOpen={expandedCard === detail.id}
              onToggle={() => setExpandedCard((prev) => (prev === detail.id ? null : detail.id))}
            />
          </div>
        ))}
      </div>

      {/* Pipeline Section */}
      <PipelineSection />
    </DocsShell>
  );
}
