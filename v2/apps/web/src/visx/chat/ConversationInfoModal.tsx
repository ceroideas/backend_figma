import React, { useMemo, useEffect, useRef, useState, useCallback } from 'react';
import { withAlpha } from '@core/theme';
import type { AttachedFile } from './useFileUpload';

/* ═══════════════════════════════════════════════════════════
   Computer View — AI Debugging & Inspection Panel
   ═══════════════════════════════════════════════════════════ */

export interface ConversationInfoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  threads: Array<{ id: string; title: string; createdAt: number; updatedAt: number }>;
  activeThreadId: string | null;
  messages: Array<{ id: string; role: string; parts: any[] }>;
  getContext: () => Record<string, unknown>;
  files: AttachedFile[];
  status: string;
  tokens: any;
}

type Tab = 'activity' | 'tools' | 'context' | 'system';

/* ── Brand constants (ztris teal palette) ─────────────────── */
const BRAND = {
  teal50: '#f0fdfa',
  teal100: '#ccfbf1',
  teal200: '#99f6e4',
  teal400: '#2dd4bf',
  teal500: '#14b8a6',
  teal600: '#0d9488',
  teal700: '#0f766e',
  teal800: '#115e59',
  glowTeal: '0 0 20px rgba(20, 184, 166, 0.25), 0 0 40px rgba(20, 184, 166, 0.08)',
  glowTealHover: '0 0 24px rgba(20, 184, 166, 0.35), 0 0 48px rgba(20, 184, 166, 0.12)',
} as const;

/* ── Tool catalog ─────────────────────────────────────────── */

interface ToolDef {
  name: string;
  category: 'project' | 'node' | 'simulation' | 'chart' | 'data' | 'ui';
  description: string;
  params: string[];
  phase?: string;
}

const TOOL_CATALOG: ToolDef[] = [
  { name: 'create_project', category: 'project', description: 'Create a new financial model project with year range and scenarios.', params: ['name', 'yearFrom', 'yearTo', 'sceneryNames'], phase: 'Phase 0' },
  { name: 'define_ontologies', category: 'project', description: 'Define business ontologies — self-contained systems that compose the model.', params: ['projectId', 'subsystems[]'], phase: 'Phase 0' },
  { name: 'list_nodes', category: 'project', description: 'Get full project tree with nodes, sceneries, and ontology assignments.', params: ['projectId'] },
  { name: 'query_project_db', category: 'project', description: 'Run read-only SQL queries against the project database.', params: ['sql'] },
  { name: 'build_tree', category: 'node', description: 'Batch-create an ontology\'s node tree structure in one call.', params: ['projectId', 'subsystemId', 'nodes[]'], phase: 'Phase 1' },
  { name: 'add_node', category: 'node', description: 'Create a single node with optional year values.', params: ['projectId', 'parentNodeId', 'name', 'tier', 'type'] },
  { name: 'update_node', category: 'node', description: 'Update node properties: name, type, distribution, or unit value.', params: ['nodeId', 'name?', 'type?', 'unit?', 'distributionShape?'] },
  { name: 'delete_node', category: 'node', description: 'Delete a node and cascade-delete all children and sceneries.', params: ['nodeId'] },
  { name: 'set_formula', category: 'node', description: 'Set the formula for a VARIABLE node using node IDs and operators.', params: ['nodeId', 'formula[]'] },
  { name: 'refine_nodes', category: 'node', description: 'Batch-update nodes with types, formulas, year values, distributions.', params: ['projectId', 'refinements[]'], phase: 'Phase 2' },
  { name: 'update_scenery', category: 'node', description: 'Change year-by-year values for a specific scenario of a node.', params: ['sceneryId', 'years'] },
  { name: 'set_scenario_values', category: 'node', description: 'Batch-set scenario year values across multiple nodes.', params: ['projectId', 'sceneryName', 'nodeValues[]'], phase: 'Phase 3' },
  { name: 'run_simulation', category: 'simulation', description: 'Run Monte Carlo simulation with configurable iterations and distributions.', params: ['projectId', 'steps', 'sceneryName', 'year', 'activeNodeIds[]'] },
  { name: 'lookup_chart', category: 'chart', description: 'Search the chart registry by keyword to find chart IDs and data formats.', params: ['query'] },
  { name: 'render_chart', category: 'chart', description: 'Render a visualization. Use exact chartId from lookup_chart.', params: ['chartId', 'title', 'data[]', 'reasoning'] },
  { name: 'profile_data', category: 'data', description: 'Analyze data columns — types, distributions, and statistics.', params: ['rows[]'] },
  { name: 'transform_data', category: 'data', description: 'Apply pipeline transforms: groupBy, pivot, filter, window, topN, bin, fillGaps.', params: ['rows[]', 'steps[]', 'description'] },
  { name: 'render_db_form', category: 'ui', description: 'Render a database-backed form for the user to review and submit.', params: ['formId', 'title', 'table', 'operation', 'fields[]'] },
  { name: 'render_db_delete', category: 'ui', description: 'Render a delete confirmation card before deleting a record.', params: ['formId', 'title', 'table', 'where', 'previewFields[]'] },
  { name: 'update_component', category: 'ui', description: 'Update the props of an interactive component currently in the UI.', params: ['componentId', 'propsUpdate'] },
  { name: 'suggest_followups', category: 'ui', description: 'Suggest 2–3 follow-up questions or actions for the user.', params: ['suggestions[]'] },
];

const CATEGORY_META: Record<string, { label: string; color: string }> = {
  project: { label: 'Project', color: '#4F46E5' },
  node: { label: 'Node', color: BRAND.teal600 },
  simulation: { label: 'Simulation', color: '#D97706' },
  chart: { label: 'Chart', color: '#059669' },
  data: { label: 'Data', color: '#7C3AED' },
  ui: { label: 'UI', color: '#DB2777' },
};

/* ── Helpers ──────────────────────────────────────────────── */

function humanize(name: string): string {
  return name.replace(/_/g, ' ').replace(/\b\w/, c => c.toUpperCase());
}
function truncate(s: string, max: number): string {
  return s.length <= max ? s : s.slice(0, max - 1) + '…';
}
function summarizeValue(v: unknown, deep = false): string {
  if (v === null || v === undefined) return 'null';
  if (Array.isArray(v)) return deep && v.length <= 3 ? `[${v.map(x => summarizeValue(x)).join(', ')}]` : `Array(${v.length})`;
  if (typeof v === 'object') { const k = Object.keys(v as object); return deep && k.length <= 3 ? `{ ${k.join(', ')} }` : `Object(${k.length} keys)`; }
  const s = String(v); return s.length > 100 ? s.slice(0, 97) + '…' : s;
}
function summarizeInputEntries(input: Record<string, unknown> | undefined): Array<[string, string]> {
  if (!input) return [];
  return Object.entries(input).slice(0, 8).map(([k, v]) => [k, summarizeValue(v, true)]);
}
function summarizeOutputEntries(output: unknown): Array<[string, string]> {
  if (!output) return [];
  if (typeof output !== 'object') return [['result', String(output)]];
  return Object.entries(output as Record<string, unknown>).slice(0, 8).map(([k, v]) => [k, summarizeValue(v, true)]);
}
function wc(text: string): number { return text.split(/\s+/).filter(Boolean).length; }
function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/* ── Log entry ────────────────────────────────────────────── */

interface LogEntry {
  key: string;
  kind: 'user' | 'assistant-text' | 'thinking' | 'tool-call' | 'tool-result' | 'tool-running' | 'system';
  toolName?: string;
  label: string;
  preview?: string;
  fullContent?: string;
  params?: Array<[string, string]>;
  wordCount?: number;
  color: string;
  muted?: boolean;
}

/* ═══════════════════════════════════════════════════════════ */

export function ConversationInfoModal({
  open, onOpenChange, threads, activeThreadId, messages, getContext, files, status, tokens,
}: ConversationInfoModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<Tab>('activity');
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set());
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);
  const [toolFilter, setToolFilter] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onOpenChange(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open && activeTab === 'activity' && scrollRef.current)
      requestAnimationFrame(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight }); });
  }, [open, messages.length, activeTab]);

  const toggleExpanded = useCallback((key: string) => {
    setExpandedEntries(prev => { const n = new Set(prev); n.has(key) ? n.delete(key) : n.add(key); return n; });
  }, []);

  const activeThread = threads?.find(t => t.id === activeThreadId);
  const context = useMemo(() => { try { return getContext(); } catch { return {}; } }, [getContext, open]); // eslint-disable-line react-hooks/exhaustive-deps
  const contextEntries = Object.entries(context);

  /* ── Activity log entries ─── */
  const logEntries = useMemo((): LogEntry[] => {
    const entries: LogEntry[] = [];
    if (activeThread) entries.push({ key: 'thread-start', kind: 'system', label: 'Conversation started', preview: activeThread.title, color: tokens.colors.textMuted, muted: true });
    for (const f of files) {
      const cols = f.rows.length > 0 ? Object.keys(f.rows[0]).length : 0;
      entries.push({ key: `file-${f.name}`, kind: 'system', label: 'File attached', preview: `${f.name} — ${f.rows.length} rows × ${cols} cols`, color: tokens.colors.textMuted, muted: true });
    }
    for (const msg of messages) {
      const parts = msg.parts ?? [];
      if (msg.role === 'user') {
        const full = parts.filter((p: any) => p.type === 'text' && typeof p.text === 'string').map((p: any) => p.text).join('\n\n');
        if (full) entries.push({ key: `${msg.id}-user`, kind: 'user', label: 'User', preview: truncate(full, 220), fullContent: full.length > 220 ? full : undefined, wordCount: wc(full), color: BRAND.teal700 });
      }
      if (msg.role === 'assistant') {
        for (let pi = 0; pi < parts.length; pi++) {
          const part = parts[pi];
          if (part.type === 'reasoning' || part.type === 'thinking') {
            const t = part.text || part.reasoning || '';
            entries.push({ key: `${msg.id}-think-${pi}`, kind: 'thinking', label: 'Thinking', preview: truncate(t, 220), fullContent: t.length > 220 ? t : undefined, wordCount: wc(t), color: '#D97706' });
          }
          if (part.type === 'text' && typeof part.text === 'string' && part.text.trim()) {
            entries.push({ key: `${msg.id}-text-${pi}`, kind: 'assistant-text', label: 'Assistant', preview: truncate(part.text.trim(), 220), fullContent: part.text.trim().length > 220 ? part.text.trim() : undefined, wordCount: wc(part.text), color: '#171717' });
          }
          if (typeof part.type === 'string' && part.type.startsWith('tool-')) {
            const tn = part.type.replace('tool-', '');
            const st = part.state as string;
            if (st === 'input-streaming' || st === 'input-available') {
              entries.push({ key: `${msg.id}-tool-${pi}-run`, kind: 'tool-running', toolName: tn, label: humanize(tn), preview: 'Executing…', params: summarizeInputEntries(part.input), color: '#D97706' });
            } else {
              entries.push({ key: `${msg.id}-tool-${pi}-call`, kind: 'tool-call', toolName: tn, label: humanize(tn), params: summarizeInputEntries(part.input), color: BRAND.teal600 });
              if (st === 'output-available') entries.push({ key: `${msg.id}-tool-${pi}-res`, kind: 'tool-result', toolName: tn, label: humanize(tn), preview: 'Completed', params: summarizeOutputEntries(part.output), color: '#059669' });
              else if (st === 'output-error') {
                const e = part.output ? typeof part.output === 'object' ? (part.output as any).error || JSON.stringify(part.output) : String(part.output) : 'Unknown error';
                entries.push({ key: `${msg.id}-tool-${pi}-err`, kind: 'tool-result', toolName: tn, label: humanize(tn), preview: truncate(e, 220), fullContent: e.length > 220 ? e : undefined, color: '#E07070' });
              }
            }
          }
        }
      }
    }
    if (status !== 'ready' && status !== 'error') entries.push({ key: 'status-live', kind: 'system', label: 'Streaming response…', color: '#D97706' });
    return entries;
  }, [messages, activeThread, files, status, tokens]);

  /* ── Summary counters ─── */
  const summary = useMemo(() => {
    let u = 0, a = 0, tc = 0, w = 0; const tu = new Map<string, number>();
    for (const m of messages) { if (m.role === 'user') u++; if (m.role === 'assistant') a++;
      for (const p of m.parts ?? []) { if (p.type === 'text' && typeof p.text === 'string') w += wc(p.text);
        if (typeof p.type === 'string' && p.type.startsWith('tool-')) { tc++; const n = p.type.replace('tool-', ''); tu.set(n, (tu.get(n) || 0) + 1); }
    }}
    return { userMsgs: u, assistantMsgs: a, toolCalls: tc, words: w, total: messages.length, toolsUsed: tu };
  }, [messages]);

  if (!open) return null;

  const statusColor = status === 'ready' ? '#059669' : status === 'error' ? '#E07070' : '#D97706';
  const statusLabel = status === 'ready' ? 'Ready' : status === 'error' ? 'Error' : 'Streaming';

  /* ── Shared styled primitives ──────────────────────────── */

  const card = (extra?: React.CSSProperties): React.CSSProperties => ({
    padding: '12px 16px',
    background: 'rgba(255,255,255,0.6)',
    backdropFilter: 'blur(8px)',
    border: '1px solid rgba(229,229,229,0.5)',
    borderRadius: 12,
    ...extra,
  });

  const sectionLabel = (color?: string): React.CSSProperties => ({
    fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
    color: color || '#a3a3a3', marginBottom: 8,
    fontFamily: tokens.fonts.ui,
  });

  const pill = (bg: string, fg: string, extra?: React.CSSProperties): React.CSSProperties => ({
    display: 'inline-flex', alignItems: 'center', gap: 5,
    fontSize: 10, fontWeight: 600, padding: '3px 10px', borderRadius: 20,
    background: bg, color: fg, ...extra,
  });

  /* ── Icon SVGs ─── */
  const ico = {
    user: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
    bot: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M12 2v6"/><circle cx="9" cy="15" r="1"/><circle cx="15" cy="15" r="1"/></svg>,
    think: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 01-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>,
    code: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>,
    check: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
    x: <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    gear: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>,
    spinner: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 11-6.219-8.56"/></svg>,
  };

  function entryIcon(e: LogEntry) {
    switch (e.kind) {
      case 'user': return ico.user;
      case 'assistant-text': return ico.bot;
      case 'thinking': return ico.think;
      case 'tool-call': case 'tool-running': return ico.code;
      case 'tool-result': return e.color === '#E07070' ? ico.x : ico.check;
      case 'system': return ico.gear;
    }
  }

  function kindBadge(e: LogEntry): string {
    if (e.kind === 'tool-call') return 'CALL';
    if (e.kind === 'tool-result') return e.color === '#E07070' ? 'ERROR' : 'DONE';
    if (e.kind === 'tool-running') return 'RUNNING';
    return '';
  }

  /* ═══════════════════════════ TABS ═══════════════════════════ */

  function renderActivity() {
    return (
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '6px 0' }}>
        {logEntries.length === 0 ? (
          <div style={{ padding: '60px 28px', textAlign: 'center' }}>
            <div style={{ width: 48, height: 48, borderRadius: 16, background: BRAND.teal50, margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={BRAND.teal500} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#171717', marginBottom: 4 }}>No activity yet</div>
            <div style={{ fontSize: 12, color: '#a3a3a3' }}>Start a conversation to see the full trace here.</div>
          </div>
        ) : logEntries.map((entry) => {
          const isExp = expandedEntries.has(entry.key);
          const hasExp = !!entry.fullContent || (entry.params && entry.params.length > 0);
          const badge = kindBadge(entry);

          return (
            <div
              key={entry.key}
              onClick={() => hasExp && toggleExpanded(entry.key)}
              style={{
                display: 'flex', gap: 12, padding: '10px 24px',
                cursor: hasExp ? 'pointer' : 'default',
                opacity: entry.muted ? 0.45 : 1,
                background: isExp ? `${entry.color}08` : 'transparent',
                borderLeft: `3px solid ${isExp ? entry.color : 'transparent'}`,
                transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              onMouseEnter={e => { if (!isExp) e.currentTarget.style.background = '#fafafa'; }}
              onMouseLeave={e => { if (!isExp) e.currentTarget.style.background = 'transparent'; }}
            >
              {/* Icon */}
              <div style={{
                width: 30, height: 30, flexShrink: 0, borderRadius: 10,
                background: `${entry.color}12`,
                color: entry.color,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginTop: 1,
              }}>
                {entry.kind === 'tool-running'
                  ? <span style={{ display: 'inline-flex', animation: 'cvSpin 1s linear infinite' }}>{entryIcon(entry)}</span>
                  : entryIcon(entry)}
              </div>

              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: entry.color }}>{entry.label}</span>
                  {badge && (
                    <span style={pill(`${entry.color}14`, entry.color, { fontSize: 9, fontWeight: 700, letterSpacing: '0.05em', fontFamily: tokens.fonts.mono, padding: '1px 6px' })}>
                      {badge}
                    </span>
                  )}
                  {entry.wordCount != null && (
                    <span style={{ fontSize: 10, color: '#a3a3a3', fontFamily: tokens.fonts.mono, marginLeft: 'auto' }}>{entry.wordCount}w</span>
                  )}
                  {hasExp && (
                    <span style={{ fontSize: 10, color: '#a3a3a3', marginLeft: entry.wordCount != null ? 0 : 'auto', transition: 'transform 0.2s', transform: isExp ? 'rotate(90deg)' : 'rotate(0deg)' }}>▸</span>
                  )}
                </div>

                {/* Preview */}
                {entry.preview && !isExp && (
                  <div style={{
                    fontSize: 11, color: '#737373', lineHeight: 1.5,
                    overflow: 'hidden', textOverflow: 'ellipsis',
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                  }}>{entry.preview}</div>
                )}

                {/* Expanded full text */}
                {isExp && entry.fullContent && (
                  <div style={{
                    marginTop: 6,
                    ...card({ padding: '12px 14px', maxHeight: 280, overflowY: 'auto', fontSize: 11, lineHeight: 1.65, whiteSpace: 'pre-wrap' as const, color: '#171717', fontFamily: entry.kind === 'thinking' ? tokens.fonts.mono : tokens.fonts.ui }),
                  }}>{entry.fullContent}</div>
                )}

                {/* Params block */}
                {entry.params && entry.params.length > 0 && (isExp || entry.kind === 'tool-call' || entry.kind === 'tool-result') && (
                  <div style={{
                    marginTop: 6,
                    ...card({ padding: '8px 12px', fontSize: 10, fontFamily: tokens.fonts.mono, lineHeight: 1.8 }),
                  }}>
                    {entry.params.map(([k, v], i) => (
                      <div key={i} style={{ display: 'flex', gap: 8, overflow: 'hidden' }}>
                        <span style={{ color: BRAND.teal600, flexShrink: 0 }}>{k}</span>
                        <span style={{ color: '#525252', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  function renderTools() {
    const hoveredDef = hoveredTool ? TOOL_CATALOG.find(t => t.name === hoveredTool) : null;
    return (
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex' }}>
        {/* List */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 0' }}>
          {/* Filter pills */}
          <div style={{ display: 'flex', gap: 5, padding: '0 24px 14px', flexWrap: 'wrap' }}>
            {[{ cat: null, label: 'All', color: '#171717', count: TOOL_CATALOG.length }, ...Object.entries(CATEGORY_META).map(([cat, m]) => ({ cat, label: m.label, color: m.color, count: TOOL_CATALOG.filter(t => t.category === cat).length }))].map(f => {
              const active = toolFilter === f.cat;
              return (
                <button key={f.label} onClick={() => setToolFilter(active ? null : f.cat)}
                  style={{
                    ...pill(active ? `${f.color}18` : '#f5f5f5', active ? f.color : '#a3a3a3', { border: `1px solid ${active ? `${f.color}40` : '#e5e5e5'}`, cursor: 'pointer', transition: 'all 0.15s', fontFamily: tokens.fonts.ui }),
                  }}
                  onMouseEnter={e => { if (!active) { e.currentTarget.style.background = '#f0f0f0'; e.currentTarget.style.color = '#525252'; }}}
                  onMouseLeave={e => { if (!active) { e.currentTarget.style.background = '#f5f5f5'; e.currentTarget.style.color = '#a3a3a3'; }}}
                >
                  {f.label} <span style={{ fontFamily: tokens.fonts.mono, opacity: 0.7 }}>{f.count}</span>
                </button>
              );
            })}
          </div>

          {/* Tool rows */}
          {(toolFilter ? [toolFilter] : [...new Set(TOOL_CATALOG.map(t => t.category))]).map(cat => {
            const meta = CATEGORY_META[cat] || { label: cat, color: '#737373' };
            return (
              <div key={cat}>
                {!toolFilter && <div style={{ ...sectionLabel(meta.color), padding: '10px 24px 4px' }}>{meta.label}</div>}
                {TOOL_CATALOG.filter(t => t.category === cat).map(t => {
                  const used = summary.toolsUsed.get(t.name) ?? 0;
                  const hovered = hoveredTool === t.name;
                  return (
                    <div key={t.name}
                      onMouseEnter={() => setHoveredTool(t.name)} onMouseLeave={() => setHoveredTool(null)}
                      style={{
                        display: 'flex', alignItems: 'flex-start', gap: 10, padding: '9px 24px',
                        background: hovered ? `${meta.color}06` : 'transparent',
                        borderLeft: `3px solid ${hovered ? meta.color : 'transparent'}`,
                        transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)', cursor: 'default',
                      }}
                    >
                      <div style={{ width: 7, height: 7, borderRadius: '50%', background: meta.color, opacity: 0.5, marginTop: 6, flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{ fontSize: 11, fontWeight: 600, fontFamily: tokens.fonts.mono, color: '#171717' }}>{t.name}</span>
                          {t.phase && <span style={pill(`${meta.color}14`, meta.color, { fontSize: 8, fontWeight: 700, letterSpacing: '0.04em', padding: '0 5px' })}>{t.phase}</span>}
                          {used > 0 && <span style={pill(BRAND.teal50, BRAND.teal700, { fontSize: 9, fontWeight: 700, fontFamily: tokens.fonts.mono, marginLeft: 'auto', padding: '1px 6px' })}>×{used}</span>}
                        </div>
                        <div style={{ fontSize: 11, color: '#737373', lineHeight: 1.45, marginTop: 2 }}>{t.description}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Preview panel */}
        {hoveredDef && (
          <div style={{
            width: 230, flexShrink: 0, borderLeft: '1px solid rgba(229,229,229,0.5)',
            padding: 20, overflowY: 'auto',
            background: 'rgba(250,250,250,0.8)', backdropFilter: 'blur(12px)',
          }}>
            <div style={sectionLabel(CATEGORY_META[hoveredDef.category]?.color)}>{CATEGORY_META[hoveredDef.category]?.label}</div>
            <div style={{ fontSize: 13, fontWeight: 700, fontFamily: tokens.fonts.mono, color: '#171717', marginBottom: 10 }}>{hoveredDef.name}</div>
            <div style={{ fontSize: 11, color: '#525252', lineHeight: 1.55, marginBottom: 16 }}>{hoveredDef.description}</div>

            <div style={sectionLabel()}>Parameters</div>
            <div style={card({ fontSize: 10, fontFamily: tokens.fonts.mono, lineHeight: 2, padding: '10px 14px' })}>
              {hoveredDef.params.map((p, i) => (
                <div key={i}><span style={{ color: BRAND.teal600 }}>{p}</span></div>
              ))}
            </div>

            {(summary.toolsUsed.get(hoveredDef.name) ?? 0) > 0 && (
              <div style={{
                marginTop: 14,
                ...pill(BRAND.teal50, BRAND.teal700, { padding: '6px 12px', fontSize: 11, borderRadius: 8, border: `1px solid ${BRAND.teal200}`, width: '100%', justifyContent: 'center' }),
              }}>
                Used {summary.toolsUsed.get(hoveredDef.name)}× this session
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  function renderContext() {
    return (
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Thread */}
        {activeThread && (<div>
          <div style={sectionLabel()}>Thread</div>
          <div style={card({ lineHeight: 1.9, fontSize: 11 })}>
            {[['Title', activeThread.title], ['ID', activeThread.id], ['Created', formatDate(activeThread.createdAt)], ['Updated', formatDate(activeThread.updatedAt)]].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 12 }}>
                <span style={{ color: '#a3a3a3', minWidth: 60 }}>{k}</span>
                <span style={{ color: '#171717', fontFamily: tokens.fonts.mono, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</span>
              </div>
            ))}
          </div>
        </div>)}

        {/* Context */}
        <div>
          <div style={sectionLabel()}>AI Context <span style={{ fontFamily: tokens.fonts.mono, opacity: 0.6 }}>{contextEntries.length}</span></div>
          {contextEntries.length > 0 ? (
            <div style={card({ fontSize: 10, fontFamily: tokens.fonts.mono, lineHeight: 1.9 })}>
              {contextEntries.map(([k, v]) => (
                <div key={k} style={{ display: 'flex', gap: 8 }}>
                  <span style={{ color: BRAND.teal600, flexShrink: 0 }}>{k}</span>
                  <span style={{ color: '#525252', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{summarizeValue(v, true)}</span>
                </div>
              ))}
            </div>
          ) : (
            <div style={card({ textAlign: 'center', color: '#a3a3a3', fontSize: 12, padding: '24px 16px' })}>No context keys set</div>
          )}
        </div>

        {/* Files */}
        <div>
          <div style={sectionLabel()}>Files <span style={{ fontFamily: tokens.fonts.mono, opacity: 0.6 }}>{files.length}</span></div>
          {files.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {files.map((f, i) => {
                const cols = f.rows.length > 0 ? Object.keys(f.rows[0]).length : 0;
                return (
                  <div key={i} style={card({ display: 'flex', alignItems: 'center', gap: 12 })}>
                    <div style={{ width: 32, height: 32, borderRadius: 10, background: BRAND.teal50, color: BRAND.teal600, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    </div>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: '#171717' }}>{f.name}</div>
                      <div style={{ fontSize: 10, color: '#a3a3a3', fontFamily: tokens.fonts.mono }}>{f.rows.length} rows × {cols} cols</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={card({ textAlign: 'center', color: '#a3a3a3', fontSize: 12, padding: '24px 16px' })}>No files attached</div>
          )}
        </div>

        {/* Tool usage */}
        {summary.toolsUsed.size > 0 && (<div>
          <div style={sectionLabel()}>Tool Usage</div>
          <div style={card()}>
            {[...summary.toolsUsed.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => {
              const max = Math.max(...summary.toolsUsed.values());
              const catColor = CATEGORY_META[TOOL_CATALOG.find(t => t.name === name)?.category ?? '']?.color || BRAND.teal500;
              return (
                <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 0' }}>
                  <span style={{ fontSize: 10, fontFamily: tokens.fonts.mono, color: '#525252', minWidth: 120 }}>{name}</span>
                  <div style={{ flex: 1, height: 6, background: '#f0f0f0', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: 3, background: `linear-gradient(90deg, ${catColor}, ${catColor}99)`, width: `${(count / max) * 100}%`, transition: 'width 0.4s cubic-bezier(0.22, 1, 0.36, 1)' }} />
                  </div>
                  <span style={{ fontSize: 10, fontWeight: 700, fontFamily: tokens.fonts.mono, color: catColor, minWidth: 18, textAlign: 'right' }}>{count}</span>
                </div>
              );
            })}
          </div>
        </div>)}
      </div>
    );
  }

  function renderSystem() {
    return (
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Stats grid */}
        <div>
          <div style={sectionLabel()}>Session Statistics</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {[
              { l: 'Messages', v: summary.total, c: BRAND.teal700 },
              { l: 'User', v: summary.userMsgs, c: BRAND.teal600 },
              { l: 'Assistant', v: summary.assistantMsgs, c: '#059669' },
              { l: 'Tool Calls', v: summary.toolCalls, c: '#D97706' },
              { l: 'Words', v: summary.words.toLocaleString(), c: '#525252' },
              { l: 'Unique Tools', v: summary.toolsUsed.size, c: '#7C3AED' },
            ].map(s => (
              <div key={s.l} style={card({ textAlign: 'center', padding: '14px 12px' })}>
                <div style={{ fontSize: 22, fontWeight: 800, fontFamily: tokens.fonts.mono, color: s.c, lineHeight: 1, letterSpacing: '-0.02em' }}>{s.v}</div>
                <div style={{ fontSize: 9, color: '#a3a3a3', marginTop: 6, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Model config */}
        <div>
          <div style={sectionLabel()}>Model Configuration</div>
          <div style={card({ lineHeight: 1.9, fontSize: 11 })}>
            {[['Provider', 'OpenRouter'], ['Transport', 'DefaultChatTransport'], ['Endpoint', '/api/chat'], ['Chat ID', 'ztris-chat'], ['Thread', activeThreadId ? activeThreadId.slice(0, 12) + '…' : 'None']].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 12 }}>
                <span style={{ color: '#a3a3a3', minWidth: 80 }}>{k}</span>
                <span style={{ color: '#171717', fontFamily: tokens.fonts.mono }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Prompt structure */}
        <div>
          <div style={sectionLabel()}>System Prompt</div>
          <div style={card({ padding: 0, overflow: 'hidden' })}>
            {[
              { label: 'Visx Chart System', desc: 'Chart registry, data formats, rendering', color: '#059669' },
              { label: 'Ztris Financial Modeling', desc: 'Domain concepts, ontology workflow', color: BRAND.teal600 },
              { label: 'Tool Definitions', desc: `${TOOL_CATALOG.length} tools with Zod schemas`, color: '#7C3AED' },
              { label: 'Project Context', desc: context['projectId'] ? `Active: ${summarizeValue(context['projectId'])}` : 'No active project', color: '#D97706' },
            ].map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderBottom: i < 3 ? '1px solid rgba(229,229,229,0.4)' : 'none' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: s.color, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#171717' }}>{s.label}</div>
                  <div style={{ fontSize: 10, color: '#a3a3a3' }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4-phase workflow */}
        <div>
          <div style={sectionLabel()}>Building Workflow</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { n: '0', l: 'Decompose into Ontologies', t: 'create_project → define_ontologies', c: '#4F46E5' },
              { n: '1', l: 'Build Structure', t: 'build_tree (per ontology)', c: BRAND.teal600 },
              { n: '2', l: 'Refine Values & Formulas', t: 'refine_nodes', c: '#059669' },
              { n: '3', l: 'Wire Ontologies & Scenarios', t: 'set_formula → set_scenario_values', c: '#D97706' },
            ].map(p => (
              <div key={p.n} style={card({ display: 'flex', gap: 14, alignItems: 'center' })}>
                <div style={{ width: 28, height: 28, borderRadius: 10, background: `${p.c}14`, color: p.c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, fontFamily: tokens.fonts.mono, flexShrink: 0 }}>{p.n}</div>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#171717' }}>{p.l}</div>
                  <div style={{ fontSize: 10, color: '#a3a3a3', fontFamily: tokens.fonts.mono, marginTop: 1 }}>{p.t}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* ── Tab config ─── */
  const tabs: Array<{ id: Tab; label: string; count?: number }> = [
    { id: 'activity', label: 'Activity', count: logEntries.length },
    { id: 'tools', label: 'Tools', count: TOOL_CATALOG.length },
    { id: 'context', label: 'Context', count: contextEntries.length + files.length },
    { id: 'system', label: 'System' },
  ];

  /* ═══════════════════════ MAIN RENDER ═══════════════════════ */

  return (
    <div
      onClick={() => onOpenChange(false)}
      style={{
        position: 'fixed', inset: 0,
        zIndex: tokens.zIndex.overlay,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.45)',
        backdropFilter: 'blur(10px)',
        fontFamily: tokens.fonts.ui,
        padding: 24,
      }}
    >
      <style>{`
        @keyframes cvSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes cvPulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
      `}</style>

      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 720,
          height: '82vh',
          display: 'flex', flexDirection: 'column',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(40px)',
          border: '1px solid rgba(229, 229, 229, 0.6)',
          borderRadius: 16,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
        }}
      >
        {/* ── Header ─── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '16px 24px',
          borderBottom: '1px solid rgba(229,229,229,0.5)',
          flexShrink: 0,
        }}>
          {/* Brand logo mark */}
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: `linear-gradient(135deg, ${BRAND.teal500}, ${BRAND.teal600})`,
            boxShadow: `0 4px 12px rgba(20, 184, 166, 0.25)`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#171717', letterSpacing: '-0.02em' }}>Computer View</div>
            <div style={{ fontSize: 11, color: '#a3a3a3', marginTop: 1 }}>
              {activeThread ? truncate(activeThread.title, 50) : 'Conversation inspector'}
            </div>
          </div>

          {/* Status pill */}
          <div style={pill(`${statusColor}14`, statusColor, { border: `1px solid ${statusColor}30`, padding: '4px 12px', borderRadius: 20 })}>
            <span style={{
              width: 6, height: 6, borderRadius: '50%', background: statusColor,
              animation: status !== 'ready' && status !== 'error' ? 'cvPulse 1.5s ease-in-out infinite' : 'none',
            }} />
            {statusLabel}
          </div>

          {/* Close */}
          <button
            onClick={() => onOpenChange(false)}
            style={{
              width: 32, height: 32, borderRadius: 10,
              background: 'transparent', border: '1px solid rgba(229,229,229,0.6)',
              cursor: 'pointer', color: '#a3a3a3',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#f5f5f5'; e.currentTarget.style.color = '#525252'; e.currentTarget.style.borderColor = '#d4d4d4'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#a3a3a3'; e.currentTarget.style.borderColor = 'rgba(229,229,229,0.6)'; }}
          >
            {ico.x}
          </button>
        </div>

        {/* ── Tabs ─── */}
        <div style={{
          display: 'flex', gap: 0,
          borderBottom: '1px solid rgba(229,229,229,0.5)',
          flexShrink: 0, padding: '0 20px',
        }}>
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '11px 16px',
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 12, fontWeight: isActive ? 700 : 500,
                  color: isActive ? BRAND.teal700 : '#a3a3a3',
                  fontFamily: tokens.fonts.ui,
                  borderBottom: `2px solid ${isActive ? BRAND.teal500 : 'transparent'}`,
                  transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}
                onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = '#525252'; }}
                onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = '#a3a3a3'; }}
              >
                {tab.label}
                {tab.count != null && (
                  <span style={{
                    fontSize: 9, fontWeight: 600, fontFamily: tokens.fonts.mono,
                    color: isActive ? BRAND.teal700 : '#a3a3a3',
                    background: isActive ? BRAND.teal50 : '#f5f5f5',
                    padding: '2px 6px', borderRadius: 6,
                    transition: 'all 0.2s',
                  }}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Content ─── */}
        {activeTab === 'activity' && renderActivity()}
        {activeTab === 'tools' && renderTools()}
        {activeTab === 'context' && renderContext()}
        {activeTab === 'system' && renderSystem()}
      </div>
    </div>
  );
}
