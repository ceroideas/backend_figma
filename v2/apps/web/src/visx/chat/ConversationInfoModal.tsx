import React, { useMemo, useEffect, useRef, useState, useCallback } from 'react';
import { withAlpha } from '@core/theme';
import type { AttachedFile } from './useFileUpload';

/* ═══════════════════════════════════════════════════════════
   ConversationInfoModal — "Computer View"
   Full debugging & inspection panel for the AI chat system.
   Tabs: Activity · Tools · Context · System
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

/* ── Tool catalog — static definitions ───────────────────── */

interface ToolDef {
  name: string;
  category: 'project' | 'node' | 'simulation' | 'chart' | 'data' | 'ui';
  description: string;
  params: string[];
  phase?: string;
}

const TOOL_CATALOG: ToolDef[] = [
  // Project
  { name: 'create_project', category: 'project', description: 'Create a new financial model project with year range and scenarios.', params: ['name', 'yearFrom', 'yearTo', 'sceneryNames'], phase: 'Phase 0' },
  { name: 'define_ontologies', category: 'project', description: 'Define business ontologies — self-contained systems that compose the model.', params: ['projectId', 'subsystems[]'], phase: 'Phase 0' },
  { name: 'list_nodes', category: 'project', description: 'Get full project tree with nodes, sceneries, and ontology assignments.', params: ['projectId'] },
  { name: 'query_project_db', category: 'project', description: 'Run read-only SQL queries against the project database.', params: ['sql'] },
  // Node
  { name: 'build_tree', category: 'node', description: 'Batch-create an ontology\'s node tree structure in one call.', params: ['projectId', 'subsystemId', 'nodes[]'], phase: 'Phase 1' },
  { name: 'add_node', category: 'node', description: 'Create a single node with optional year values.', params: ['projectId', 'parentNodeId', 'name', 'tier', 'type'] },
  { name: 'update_node', category: 'node', description: 'Update node properties: name, type, distribution, or unit value.', params: ['nodeId', 'name?', 'type?', 'unit?', 'distributionShape?'] },
  { name: 'delete_node', category: 'node', description: 'Delete a node and cascade-delete all children and sceneries.', params: ['nodeId'] },
  { name: 'set_formula', category: 'node', description: 'Set the formula for a VARIABLE node using node IDs and operators.', params: ['nodeId', 'formula[]'] },
  { name: 'refine_nodes', category: 'node', description: 'Batch-update nodes with types, formulas, year values, distributions.', params: ['projectId', 'refinements[]'], phase: 'Phase 2' },
  { name: 'update_scenery', category: 'node', description: 'Change year-by-year values for a specific scenario of a node.', params: ['sceneryId', 'years'] },
  { name: 'set_scenario_values', category: 'node', description: 'Batch-set scenario year values across multiple nodes.', params: ['projectId', 'sceneryName', 'nodeValues[]'], phase: 'Phase 3' },
  // Simulation
  { name: 'run_simulation', category: 'simulation', description: 'Run Monte Carlo simulation with configurable iterations and distributions.', params: ['projectId', 'steps', 'sceneryName', 'year', 'activeNodeIds[]'] },
  // Chart / visx
  { name: 'lookup_chart', category: 'chart', description: 'Search the chart registry by keyword to find chart IDs and data formats.', params: ['query'] },
  { name: 'render_chart', category: 'chart', description: 'Render a visualization. Use exact chartId from lookup_chart.', params: ['chartId', 'title', 'data[]', 'reasoning'] },
  // Data
  { name: 'profile_data', category: 'data', description: 'Analyze data columns — types, distributions, and statistics.', params: ['rows[]'] },
  { name: 'transform_data', category: 'data', description: 'Apply pipeline transforms: groupBy, pivot, filter, window, topN, bin, fillGaps.', params: ['rows[]', 'steps[]', 'description'] },
  // UI
  { name: 'render_db_form', category: 'ui', description: 'Render a database-backed form for the user to review and submit.', params: ['formId', 'title', 'table', 'operation', 'fields[]'] },
  { name: 'render_db_delete', category: 'ui', description: 'Render a delete confirmation card before deleting a record.', params: ['formId', 'title', 'table', 'where', 'previewFields[]'] },
  { name: 'update_component', category: 'ui', description: 'Update the props of an interactive component currently in the UI.', params: ['componentId', 'propsUpdate'] },
  { name: 'suggest_followups', category: 'ui', description: 'Suggest 2–3 follow-up questions or actions for the user.', params: ['suggestions[]'] },
];

const CATEGORY_META: Record<string, { label: string; color: string }> = {
  project: { label: 'Project', color: '#4F46E5' },
  node: { label: 'Node', color: '#0891B2' },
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
  if (s.length <= max) return s;
  return s.slice(0, max - 1) + '…';
}

function summarizeValue(v: unknown, deep = false): string {
  if (v === null || v === undefined) return 'null';
  if (Array.isArray(v)) {
    if (deep && v.length <= 3) return `[${v.map(x => summarizeValue(x)).join(', ')}]`;
    return `Array(${v.length})`;
  }
  if (typeof v === 'object') {
    const keys = Object.keys(v as object);
    if (deep && keys.length <= 3) return `{ ${keys.join(', ')} }`;
    return `Object(${keys.length} keys)`;
  }
  const s = String(v);
  return s.length > 100 ? s.slice(0, 97) + '…' : s;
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

function wordCount(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/* ── Log entry type ──────────────────────────────────────── */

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
  iconBg: string;
  muted?: boolean;
}

/* ═══════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════ */

export function ConversationInfoModal({
  open,
  onOpenChange,
  threads,
  activeThreadId,
  messages,
  getContext,
  files,
  status,
  tokens,
}: ConversationInfoModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<Tab>('activity');
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set());
  const [hoveredTool, setHoveredTool] = useState<string | null>(null);
  const [toolFilter, setToolFilter] = useState<string | null>(null);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onOpenChange]);

  // Auto-scroll log to bottom on open
  useEffect(() => {
    if (open && activeTab === 'activity' && scrollRef.current) {
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
      });
    }
  }, [open, messages.length, activeTab]);

  const toggleExpanded = useCallback((key: string) => {
    setExpandedEntries(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  }, []);

  const activeThread = threads?.find(t => t.id === activeThreadId);

  const context = useMemo(() => {
    try { return getContext(); } catch { return {}; }
  }, [getContext, open]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Build activity log ─── */
  const logEntries = useMemo((): LogEntry[] => {
    const entries: LogEntry[] = [];
    const blue = tokens.colors.series.blue;
    const teal = tokens.colors.series.teal;

    // Thread created
    if (activeThread) {
      entries.push({
        key: 'thread-start',
        kind: 'system',
        label: 'Conversation started',
        preview: activeThread.title,
        color: tokens.colors.textMuted,
        iconBg: tokens.colors.surfaceAlt,
        muted: true,
      });
    }

    // Files
    for (const f of files) {
      const cols = f.rows.length > 0 ? Object.keys(f.rows[0]).length : 0;
      entries.push({
        key: `file-${f.name}`,
        kind: 'system',
        label: 'File attached',
        preview: `${f.name} — ${f.rows.length} rows × ${cols} cols`,
        color: tokens.colors.textMuted,
        iconBg: tokens.colors.surfaceAlt,
        muted: true,
      });
    }

    for (const msg of messages) {
      const parts = msg.parts ?? [];

      if (msg.role === 'user') {
        const texts = parts.filter((p: any) => p.type === 'text' && typeof p.text === 'string').map((p: any) => p.text as string);
        const full = texts.join('\n\n');
        if (full) {
          entries.push({
            key: `${msg.id}-user`,
            kind: 'user',
            label: 'User message',
            preview: truncate(full, 200),
            fullContent: full.length > 200 ? full : undefined,
            wordCount: wordCount(full),
            color: blue,
            iconBg: withAlpha(blue, 0.1),
          });
        }
      }

      if (msg.role === 'assistant') {
        for (let pi = 0; pi < parts.length; pi++) {
          const part = parts[pi];

          // Thinking / reasoning (some AI SDKs include reasoning parts)
          if (part.type === 'reasoning' || part.type === 'thinking') {
            const text = part.text || part.reasoning || '';
            entries.push({
              key: `${msg.id}-think-${pi}`,
              kind: 'thinking',
              label: 'Thinking',
              preview: truncate(text, 200),
              fullContent: text.length > 200 ? text : undefined,
              wordCount: wordCount(text),
              color: tokens.colors.series.amber,
              iconBg: withAlpha(tokens.colors.series.amber, 0.1),
            });
          }

          if (part.type === 'text' && typeof part.text === 'string' && part.text.trim()) {
            entries.push({
              key: `${msg.id}-text-${pi}`,
              kind: 'assistant-text',
              label: 'Assistant response',
              preview: truncate(part.text.trim(), 200),
              fullContent: part.text.trim().length > 200 ? part.text.trim() : undefined,
              wordCount: wordCount(part.text),
              color: tokens.colors.textPrimary,
              iconBg: withAlpha(teal, 0.1),
            });
          }

          if (typeof part.type === 'string' && part.type.startsWith('tool-')) {
            const toolName = part.type.replace('tool-', '');
            const state = part.state as string;
            const isComplete = state === 'output-available';
            const isError = state === 'output-error';
            const isRunning = state === 'input-streaming' || state === 'input-available';

            if (isRunning) {
              entries.push({
                key: `${msg.id}-tool-${pi}-run`,
                kind: 'tool-running',
                toolName,
                label: humanize(toolName),
                preview: 'Executing…',
                params: summarizeInputEntries(part.input),
                color: tokens.colors.warning,
                iconBg: withAlpha(tokens.colors.warning, 0.1),
              });
            } else {
              // Call
              entries.push({
                key: `${msg.id}-tool-${pi}-call`,
                kind: 'tool-call',
                toolName,
                label: humanize(toolName),
                params: summarizeInputEntries(part.input),
                color: teal,
                iconBg: withAlpha(teal, 0.08),
              });

              // Result
              if (isComplete) {
                entries.push({
                  key: `${msg.id}-tool-${pi}-result`,
                  kind: 'tool-result',
                  toolName,
                  label: humanize(toolName),
                  preview: 'Completed',
                  params: summarizeOutputEntries(part.output),
                  color: tokens.colors.positive,
                  iconBg: withAlpha(tokens.colors.positive, 0.08),
                });
              } else if (isError) {
                const errMsg = part.output
                  ? typeof part.output === 'object' ? (part.output as any).error || JSON.stringify(part.output) : String(part.output)
                  : 'Unknown error';
                entries.push({
                  key: `${msg.id}-tool-${pi}-err`,
                  kind: 'tool-result',
                  toolName,
                  label: humanize(toolName),
                  preview: truncate(errMsg, 200),
                  fullContent: errMsg.length > 200 ? errMsg : undefined,
                  color: tokens.colors.negative,
                  iconBg: withAlpha(tokens.colors.negative, 0.08),
                });
              }
            }
          }
        }
      }
    }

    // Current status
    if (status !== 'ready' && status !== 'error') {
      entries.push({
        key: 'status-live',
        kind: 'system',
        label: 'Streaming response…',
        color: tokens.colors.warning,
        iconBg: withAlpha(tokens.colors.warning, 0.1),
      });
    }

    return entries;
  }, [messages, activeThread, files, status, tokens]);

  /* ── Summary counters ─── */
  const summary = useMemo(() => {
    let userMsgs = 0, assistantMsgs = 0, toolCalls = 0, words = 0;
    const toolsUsed = new Map<string, number>();
    for (const msg of messages) {
      if (msg.role === 'user') userMsgs++;
      if (msg.role === 'assistant') assistantMsgs++;
      for (const part of msg.parts ?? []) {
        if (part.type === 'text' && typeof part.text === 'string') words += wordCount(part.text);
        if (typeof part.type === 'string' && part.type.startsWith('tool-')) {
          toolCalls++;
          const tn = part.type.replace('tool-', '');
          toolsUsed.set(tn, (toolsUsed.get(tn) || 0) + 1);
        }
      }
    }
    return { userMsgs, assistantMsgs, toolCalls, words, total: messages.length, toolsUsed };
  }, [messages]);

  if (!open) return null;

  /* ── Color helpers ─── */
  const blue = tokens.colors.series.blue;
  const teal = tokens.colors.series.teal;
  const statusColor = status === 'ready' ? tokens.colors.positive : status === 'error' ? tokens.colors.negative : tokens.colors.warning;
  const statusLabel = status === 'ready' ? 'Ready' : status === 'error' ? 'Error' : 'Streaming';

  /* ── Icon SVGs ─── */
  const icons = {
    user: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
      </svg>
    ),
    assistant: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a4 4 0 014 4v2H8V6a4 4 0 014-4z" /><rect x="3" y="8" width="18" height="12" rx="2" /><line x1="9" y1="14" x2="9" y2="14.01" /><line x1="15" y1="14" x2="15" y2="14.01" />
      </svg>
    ),
    thinking: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" /><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" /><line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
    ),
    tool: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
      </svg>
    ),
    check: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12" />
      </svg>
    ),
    error: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
      </svg>
    ),
    system: (
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
      </svg>
    ),
    spinner: (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12a9 9 0 11-6.219-8.56" />
      </svg>
    ),
  };

  function getEntryIcon(entry: LogEntry) {
    switch (entry.kind) {
      case 'user': return icons.user;
      case 'assistant-text': return icons.assistant;
      case 'thinking': return icons.thinking;
      case 'tool-call': return icons.tool;
      case 'tool-result': return entry.color === tokens.colors.negative ? icons.error : icons.check;
      case 'tool-running': return icons.spinner;
      case 'system': return icons.system;
    }
  }

  function getKindLabel(entry: LogEntry): string {
    switch (entry.kind) {
      case 'tool-call': return 'CALL';
      case 'tool-result': return entry.color === tokens.colors.negative ? 'ERROR' : 'RESULT';
      case 'tool-running': return 'RUNNING';
      default: return '';
    }
  }

  /* ── Render helpers ─── */

  const contextEntries = Object.entries(context);

  function renderActivityTab() {
    return (
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>
        {logEntries.length === 0 ? (
          <div style={{ padding: '60px 24px', textAlign: 'center' }}>
            <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.3 }}>💬</div>
            <div style={{ fontSize: 12, color: tokens.colors.textMuted }}>
              No activity yet — start a conversation to see the full trace here.
            </div>
          </div>
        ) : (
          logEntries.map((entry, i) => {
            const isExpanded = expandedEntries.has(entry.key);
            const hasExpandable = !!entry.fullContent || (entry.params && entry.params.length > 0);
            const kindLabel = getKindLabel(entry);

            return (
              <div
                key={entry.key}
                onClick={() => hasExpandable && toggleExpanded(entry.key)}
                style={{
                  display: 'flex',
                  gap: 12,
                  padding: '10px 20px',
                  cursor: hasExpandable ? 'pointer' : 'default',
                  opacity: entry.muted ? 0.5 : 1,
                  background: isExpanded ? withAlpha(entry.color, 0.03) : 'transparent',
                  borderLeft: `3px solid ${isExpanded ? entry.color : 'transparent'}`,
                  transition: 'background 0.15s, border-color 0.15s',
                }}
                onMouseEnter={e => {
                  if (!isExpanded) e.currentTarget.style.background = tokens.colors.surfaceHover;
                }}
                onMouseLeave={e => {
                  if (!isExpanded) e.currentTarget.style.background = 'transparent';
                }}
              >
                {/* Icon */}
                <div style={{
                  width: 28, height: 28, flexShrink: 0,
                  borderRadius: 8,
                  background: entry.iconBg,
                  color: entry.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginTop: 1,
                }}>
                  {getEntryIcon(entry)}
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  {/* Label row */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                    <span style={{
                      fontSize: 12, fontWeight: 600, color: entry.color,
                      fontFamily: tokens.fonts.ui,
                    }}>
                      {entry.label}
                    </span>
                    {kindLabel && (
                      <span style={{
                        fontSize: 9, fontWeight: 700, letterSpacing: '0.06em',
                        color: entry.color, opacity: 0.7,
                        fontFamily: tokens.fonts.mono,
                        background: withAlpha(entry.color, 0.08),
                        padding: '1px 5px',
                        borderRadius: 3,
                      }}>
                        {kindLabel}
                      </span>
                    )}
                    {entry.kind === 'tool-running' && (
                      <span style={{
                        display: 'inline-block', width: 12, height: 12,
                        animation: 'spinnerRotate 1s linear infinite',
                        color: entry.color,
                      }}>
                        {icons.spinner}
                      </span>
                    )}
                    {entry.wordCount != null && (
                      <span style={{
                        fontSize: 9, color: tokens.colors.textMuted,
                        fontFamily: tokens.fonts.mono, marginLeft: 'auto',
                      }}>
                        {entry.wordCount} words
                      </span>
                    )}
                    {hasExpandable && (
                      <span style={{
                        fontSize: 9, color: tokens.colors.textMuted,
                        marginLeft: entry.wordCount != null ? 0 : 'auto',
                        transition: 'transform 0.15s',
                        transform: isExpanded ? 'rotate(90deg)' : 'rotate(0)',
                      }}>
                        ▸
                      </span>
                    )}
                  </div>

                  {/* Preview text */}
                  {entry.preview && !isExpanded && (
                    <div style={{
                      fontSize: 11, color: tokens.colors.textSecondary,
                      lineHeight: 1.5,
                      overflow: 'hidden', textOverflow: 'ellipsis',
                      display: '-webkit-box',
                      WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                    }}>
                      {entry.preview}
                    </div>
                  )}

                  {/* Expanded: full content */}
                  {isExpanded && entry.fullContent && (
                    <div style={{
                      fontSize: 11, color: tokens.colors.textPrimary,
                      lineHeight: 1.6, whiteSpace: 'pre-wrap',
                      marginTop: 4,
                      padding: '10px 12px',
                      background: tokens.colors.surfaceAlt,
                      border: `1px solid ${tokens.colors.borderLight}`,
                      borderRadius: 6,
                      fontFamily: entry.kind === 'thinking' ? tokens.fonts.mono : tokens.fonts.ui,
                      maxHeight: 300, overflowY: 'auto',
                    }}>
                      {entry.fullContent}
                    </div>
                  )}

                  {/* Expanded: params (or always for tool calls when compact) */}
                  {entry.params && entry.params.length > 0 && (isExpanded || entry.kind === 'tool-call' || entry.kind === 'tool-result') && (
                    <div style={{
                      marginTop: 4,
                      padding: '6px 10px',
                      background: tokens.colors.surfaceAlt,
                      border: `1px solid ${tokens.colors.borderLight}`,
                      borderRadius: 6,
                      fontSize: 10,
                      fontFamily: tokens.fonts.mono,
                      lineHeight: 1.7,
                    }}>
                      {entry.params.map(([k, v], pi) => (
                        <div key={pi} style={{ display: 'flex', gap: 8, overflow: 'hidden' }}>
                          <span style={{ color: tokens.colors.textMuted, flexShrink: 0 }}>{k}</span>
                          <span style={{
                            color: tokens.colors.textPrimary,
                            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                          }}>{v}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    );
  }

  function renderToolsTab() {
    const categories = toolFilter ? [toolFilter] : [...new Set(TOOL_CATALOG.map(t => t.category))];
    const hoveredDef = hoveredTool ? TOOL_CATALOG.find(t => t.name === hoveredTool) : null;

    return (
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex' }}>
        {/* Tool list */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '12px 0' }}>
          {/* Category filter chips */}
          <div style={{ display: 'flex', gap: 4, padding: '0 20px 12px', flexWrap: 'wrap' }}>
            <button
              onClick={() => setToolFilter(null)}
              style={{
                fontSize: 10, fontWeight: 600, padding: '3px 8px',
                border: `1px solid ${!toolFilter ? blue : tokens.colors.borderLight}`,
                background: !toolFilter ? withAlpha(blue, 0.08) : 'transparent',
                color: !toolFilter ? blue : tokens.colors.textMuted,
                borderRadius: 4, cursor: 'pointer', fontFamily: tokens.fonts.ui,
                transition: 'all 0.15s',
              }}
            >
              All ({TOOL_CATALOG.length})
            </button>
            {Object.entries(CATEGORY_META).map(([cat, meta]) => {
              const count = TOOL_CATALOG.filter(t => t.category === cat).length;
              const isActive = toolFilter === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setToolFilter(isActive ? null : cat)}
                  style={{
                    fontSize: 10, fontWeight: 600, padding: '3px 8px',
                    border: `1px solid ${isActive ? meta.color : tokens.colors.borderLight}`,
                    background: isActive ? withAlpha(meta.color, 0.08) : 'transparent',
                    color: isActive ? meta.color : tokens.colors.textMuted,
                    borderRadius: 4, cursor: 'pointer', fontFamily: tokens.fonts.ui,
                    transition: 'all 0.15s',
                  }}
                >
                  {meta.label} ({count})
                </button>
              );
            })}
          </div>

          {categories.map(cat => {
            const meta = CATEGORY_META[cat] || { label: cat, color: tokens.colors.textMuted };
            const tools = TOOL_CATALOG.filter(t => t.category === cat);
            return (
              <div key={cat}>
                {!toolFilter && (
                  <div style={{
                    fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
                    color: meta.color, padding: '8px 20px 4px',
                    fontFamily: tokens.fonts.ui,
                  }}>
                    {meta.label}
                  </div>
                )}
                {tools.map(t => {
                  const usageCount = summary.toolsUsed.get(t.name) ?? 0;
                  const isHovered = hoveredTool === t.name;
                  return (
                    <div
                      key={t.name}
                      onMouseEnter={() => setHoveredTool(t.name)}
                      onMouseLeave={() => setHoveredTool(null)}
                      style={{
                        display: 'flex', alignItems: 'flex-start', gap: 10,
                        padding: '8px 20px',
                        background: isHovered ? withAlpha(meta.color, 0.04) : 'transparent',
                        borderLeft: `3px solid ${isHovered ? meta.color : 'transparent'}`,
                        transition: 'all 0.15s', cursor: 'default',
                      }}
                    >
                      {/* Tool icon dot */}
                      <div style={{
                        width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                        background: meta.color, marginTop: 5, opacity: 0.6,
                      }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span style={{
                            fontSize: 11, fontWeight: 600, fontFamily: tokens.fonts.mono,
                            color: tokens.colors.textPrimary,
                          }}>
                            {t.name}
                          </span>
                          {t.phase && (
                            <span style={{
                              fontSize: 8, fontWeight: 700, letterSpacing: '0.05em',
                              color: meta.color, background: withAlpha(meta.color, 0.1),
                              padding: '1px 4px', borderRadius: 3,
                            }}>
                              {t.phase}
                            </span>
                          )}
                          {usageCount > 0 && (
                            <span style={{
                              fontSize: 9, fontWeight: 600, fontFamily: tokens.fonts.mono,
                              color: teal, background: withAlpha(teal, 0.1),
                              padding: '1px 5px', borderRadius: 3, marginLeft: 'auto',
                            }}>
                              ×{usageCount}
                            </span>
                          )}
                        </div>
                        <div style={{
                          fontSize: 10, color: tokens.colors.textSecondary, lineHeight: 1.4,
                          marginTop: 2,
                        }}>
                          {t.description}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Tool preview panel — shows on hover */}
        {hoveredDef && (
          <div style={{
            width: 220, flexShrink: 0, borderLeft: `1px solid ${tokens.colors.borderLight}`,
            padding: 16, overflowY: 'auto',
            background: tokens.colors.surfaceAlt,
          }}>
            <div style={{
              fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
              color: CATEGORY_META[hoveredDef.category]?.color || tokens.colors.textMuted,
              marginBottom: 8,
            }}>
              {CATEGORY_META[hoveredDef.category]?.label}
            </div>
            <div style={{
              fontSize: 12, fontWeight: 700, fontFamily: tokens.fonts.mono,
              color: tokens.colors.textPrimary, marginBottom: 8,
            }}>
              {hoveredDef.name}
            </div>
            <div style={{
              fontSize: 11, color: tokens.colors.textSecondary, lineHeight: 1.5, marginBottom: 12,
            }}>
              {hoveredDef.description}
            </div>

            <div style={{
              fontSize: 9, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
              color: tokens.colors.textMuted, marginBottom: 6,
            }}>
              Parameters
            </div>
            <div style={{
              padding: '8px 10px',
              background: tokens.colors.surface,
              border: `1px solid ${tokens.colors.borderLight}`,
              borderRadius: 6,
              fontSize: 10, fontFamily: tokens.fonts.mono, lineHeight: 1.8,
            }}>
              {hoveredDef.params.map((p, i) => (
                <div key={i} style={{ color: tokens.colors.textPrimary }}>
                  <span style={{ color: teal }}>{p}</span>
                </div>
              ))}
            </div>

            {/* Usage in this conversation */}
            {(summary.toolsUsed.get(hoveredDef.name) ?? 0) > 0 && (
              <div style={{
                marginTop: 12, padding: '6px 10px',
                background: withAlpha(teal, 0.05),
                border: `1px solid ${withAlpha(teal, 0.15)}`,
                borderRadius: 6,
                fontSize: 10, color: teal, fontWeight: 600,
                display: 'flex', alignItems: 'center', gap: 6,
              }}>
                <span style={{ color: tokens.colors.positive }}>●</span>
                Used {summary.toolsUsed.get(hoveredDef.name)} time{(summary.toolsUsed.get(hoveredDef.name) ?? 0) > 1 ? 's' : ''} in this conversation
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  function renderContextTab() {
    return (
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 0' }}>
        {/* Thread Info */}
        {activeThread && (
          <div style={{ padding: '0 20px 16px' }}>
            <div style={{
              fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
              color: tokens.colors.textMuted, marginBottom: 8,
            }}>
              Thread
            </div>
            <div style={{
              padding: '10px 14px', background: tokens.colors.surfaceAlt,
              border: `1px solid ${tokens.colors.borderLight}`, borderRadius: 8,
              fontSize: 11, lineHeight: 1.8,
            }}>
              {[
                ['Title', activeThread.title],
                ['ID', activeThread.id],
                ['Created', formatDate(activeThread.createdAt)],
                ['Updated', formatDate(activeThread.updatedAt)],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', gap: 12 }}>
                  <span style={{ color: tokens.colors.textMuted, fontFamily: tokens.fonts.ui, minWidth: 60 }}>{k}</span>
                  <span style={{ color: tokens.colors.textPrimary, fontFamily: tokens.fonts.mono, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Context */}
        <div style={{ padding: '0 20px 16px' }}>
          <div style={{
            fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
            color: tokens.colors.textMuted, marginBottom: 8,
          }}>
            AI Context ({contextEntries.length} keys)
          </div>
          {contextEntries.length > 0 ? (
            <div style={{
              padding: '10px 14px', background: tokens.colors.surfaceAlt,
              border: `1px solid ${tokens.colors.borderLight}`, borderRadius: 8,
              fontSize: 10, fontFamily: tokens.fonts.mono, lineHeight: 1.8,
            }}>
              {contextEntries.map(([k, v]) => (
                <div key={k} style={{ display: 'flex', gap: 8 }}>
                  <span style={{ color: teal, flexShrink: 0 }}>{k}</span>
                  <span style={{ color: tokens.colors.textSecondary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {summarizeValue(v, true)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div style={{
              padding: '20px 14px', background: tokens.colors.surfaceAlt,
              border: `1px solid ${tokens.colors.borderLight}`, borderRadius: 8,
              fontSize: 11, color: tokens.colors.textMuted, textAlign: 'center',
            }}>
              No context keys set
            </div>
          )}
        </div>

        {/* Files */}
        <div style={{ padding: '0 20px 16px' }}>
          <div style={{
            fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
            color: tokens.colors.textMuted, marginBottom: 8,
          }}>
            Attached Files ({files.length})
          </div>
          {files.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {files.map((f, i) => {
                const cols = f.rows.length > 0 ? Object.keys(f.rows[0]).length : 0;
                return (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '8px 14px', background: tokens.colors.surfaceAlt,
                    border: `1px solid ${tokens.colors.borderLight}`, borderRadius: 8,
                  }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 6,
                      background: withAlpha(tokens.colors.series.emerald, 0.1),
                      color: tokens.colors.series.emerald,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700,
                    }}>
                      📄
                    </div>
                    <div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: tokens.colors.textPrimary }}>{f.name}</div>
                      <div style={{ fontSize: 10, color: tokens.colors.textMuted, fontFamily: tokens.fonts.mono }}>
                        {f.rows.length} rows × {cols} cols
                        {f.status !== 'ready' && ` · ${f.status}`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{
              padding: '20px 14px', background: tokens.colors.surfaceAlt,
              border: `1px solid ${tokens.colors.borderLight}`, borderRadius: 8,
              fontSize: 11, color: tokens.colors.textMuted, textAlign: 'center',
            }}>
              No files attached
            </div>
          )}
        </div>

        {/* Tool usage summary */}
        {summary.toolsUsed.size > 0 && (
          <div style={{ padding: '0 20px 16px' }}>
            <div style={{
              fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
              color: tokens.colors.textMuted, marginBottom: 8,
            }}>
              Tool Usage This Session
            </div>
            <div style={{
              padding: '10px 14px', background: tokens.colors.surfaceAlt,
              border: `1px solid ${tokens.colors.borderLight}`, borderRadius: 8,
            }}>
              {[...summary.toolsUsed.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => {
                const max = Math.max(...summary.toolsUsed.values());
                const cat = TOOL_CATALOG.find(t => t.name === name)?.category;
                const catColor = cat ? CATEGORY_META[cat]?.color : teal;
                return (
                  <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '3px 0' }}>
                    <span style={{ fontSize: 10, fontFamily: tokens.fonts.mono, color: tokens.colors.textSecondary, minWidth: 120 }}>
                      {name}
                    </span>
                    <div style={{
                      flex: 1, height: 6, background: tokens.colors.borderLight, borderRadius: 3, overflow: 'hidden',
                    }}>
                      <div style={{
                        height: '100%', borderRadius: 3,
                        background: `linear-gradient(90deg, ${catColor}, ${withAlpha(catColor, 0.6)})`,
                        width: `${(count / max) * 100}%`,
                        transition: 'width 0.3s ease',
                      }} />
                    </div>
                    <span style={{ fontSize: 10, fontWeight: 600, fontFamily: tokens.fonts.mono, color: catColor, minWidth: 20, textAlign: 'right' }}>
                      {count}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  function renderSystemTab() {
    return (
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 0' }}>
        {/* Model info */}
        <div style={{ padding: '0 20px 16px' }}>
          <div style={{
            fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
            color: tokens.colors.textMuted, marginBottom: 8,
          }}>
            Model Configuration
          </div>
          <div style={{
            padding: '10px 14px', background: tokens.colors.surfaceAlt,
            border: `1px solid ${tokens.colors.borderLight}`, borderRadius: 8,
            fontSize: 11, lineHeight: 1.8,
          }}>
            {[
              ['Provider', 'OpenRouter'],
              ['Transport', 'DefaultChatTransport'],
              ['Endpoint', '/api/chat'],
              ['Chat ID', 'ztris-chat'],
              ['Thread', activeThreadId ? activeThreadId.slice(0, 12) + '…' : 'None'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', gap: 12 }}>
                <span style={{ color: tokens.colors.textMuted, minWidth: 80 }}>{k}</span>
                <span style={{ color: tokens.colors.textPrimary, fontFamily: tokens.fonts.mono }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* System prompt structure */}
        <div style={{ padding: '0 20px 16px' }}>
          <div style={{
            fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
            color: tokens.colors.textMuted, marginBottom: 8,
          }}>
            System Prompt Structure
          </div>
          <div style={{
            padding: '10px 14px', background: tokens.colors.surfaceAlt,
            border: `1px solid ${tokens.colors.borderLight}`, borderRadius: 8,
          }}>
            {[
              { label: 'Visx Chart System', desc: 'Chart registry, data formats, rendering rules', color: tokens.colors.series.emerald },
              { label: 'Ztris Financial Modeling', desc: 'Domain concepts, ontology workflow, building phases', color: tokens.colors.series.blue },
              { label: 'Tool Definitions', desc: `${TOOL_CATALOG.length} tools with Zod schemas`, color: teal },
              { label: 'Project Context', desc: context['projectId'] ? `Active project: ${summarizeValue(context['projectId'])}` : 'No active project', color: tokens.colors.series.amber },
            ].map((section, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'flex-start', gap: 8, padding: '6px 0',
                borderBottom: i < 3 ? `1px solid ${tokens.colors.borderLight}` : 'none',
              }}>
                <div style={{
                  width: 6, height: 6, borderRadius: '50%', background: section.color,
                  flexShrink: 0, marginTop: 5,
                }} />
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: tokens.colors.textPrimary }}>{section.label}</div>
                  <div style={{ fontSize: 10, color: tokens.colors.textSecondary }}>{section.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4-Phase workflow */}
        <div style={{ padding: '0 20px 16px' }}>
          <div style={{
            fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
            color: tokens.colors.textMuted, marginBottom: 8,
          }}>
            Model Building Workflow
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {[
              { phase: '0', label: 'Decompose into Ontologies', tools: ['create_project', 'define_ontologies'], color: '#4F46E5' },
              { phase: '1', label: 'Build Structure per Ontology', tools: ['build_tree'], color: '#0891B2' },
              { phase: '2', label: 'Refine with Values & Formulas', tools: ['refine_nodes'], color: '#059669' },
              { phase: '3', label: 'Wire Ontologies & Scenarios', tools: ['set_formula', 'set_scenario_values'], color: '#D97706' },
            ].map((p, i) => (
              <div key={i} style={{
                padding: '10px 14px', background: tokens.colors.surfaceAlt,
                border: `1px solid ${tokens.colors.borderLight}`, borderRadius: 8,
                display: 'flex', gap: 12, alignItems: 'flex-start',
              }}>
                <div style={{
                  width: 24, height: 24, borderRadius: 6,
                  background: withAlpha(p.color, 0.12),
                  color: p.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 800, fontFamily: tokens.fonts.mono, flexShrink: 0,
                }}>
                  {p.phase}
                </div>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: tokens.colors.textPrimary }}>{p.label}</div>
                  <div style={{ fontSize: 10, color: tokens.colors.textMuted, fontFamily: tokens.fonts.mono, marginTop: 2 }}>
                    {p.tools.join(' → ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Session stats */}
        <div style={{ padding: '0 20px 16px' }}>
          <div style={{
            fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
            color: tokens.colors.textMuted, marginBottom: 8,
          }}>
            Session Statistics
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6,
          }}>
            {[
              { label: 'Messages', value: summary.total, color: blue },
              { label: 'User', value: summary.userMsgs, color: blue },
              { label: 'Assistant', value: summary.assistantMsgs, color: teal },
              { label: 'Tool Calls', value: summary.toolCalls, color: tokens.colors.series.amber },
              { label: 'Words', value: summary.words.toLocaleString(), color: tokens.colors.textMuted },
              { label: 'Tools Used', value: summary.toolsUsed.size, color: tokens.colors.series.emerald },
            ].map(s => (
              <div key={s.label} style={{
                padding: '10px 12px', background: tokens.colors.surfaceAlt,
                border: `1px solid ${tokens.colors.borderLight}`, borderRadius: 8,
                textAlign: 'center',
              }}>
                <div style={{ fontSize: 18, fontWeight: 700, fontFamily: tokens.fonts.mono, color: s.color, lineHeight: 1 }}>
                  {s.value}
                </div>
                <div style={{ fontSize: 9, color: tokens.colors.textMuted, marginTop: 4, fontWeight: 500 }}>
                  {s.label}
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

  /* ═══════════════════════════════════════════════════════════
     RENDER
     ═══════════════════════════════════════════════════════════ */

  return (
    <div
      onClick={() => onOpenChange(false)}
      style={{
        position: 'fixed', inset: 0,
        zIndex: tokens.zIndex.overlay,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(8px)',
        fontFamily: tokens.fonts.ui,
        padding: 24,
      }}
    >
      <style>{`
        @keyframes spinnerRotate { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 700,
          height: '80vh',
          display: 'flex', flexDirection: 'column',
          background: tokens.colors.surface,
          border: `1px solid ${tokens.colors.border}`,
          borderRadius: tokens.radii.lg,
          boxShadow: tokens.shadows.modal,
          overflow: 'hidden',
        }}
      >
        {/* ── Header ─── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '14px 20px',
          borderBottom: `1px solid ${tokens.colors.borderLight}`,
          flexShrink: 0,
          background: tokens.colors.surface,
        }}>
          {/* Logo mark */}
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: `linear-gradient(135deg, ${blue}, ${teal})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: tokens.colors.textPrimary, letterSpacing: '-0.01em' }}>
              Computer View
            </div>
            <div style={{ fontSize: 10, color: tokens.colors.textMuted }}>
              {activeThread ? truncate(activeThread.title, 50) : 'Conversation inspector'}
            </div>
          </div>

          {/* Status */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '4px 10px', borderRadius: 20,
            background: withAlpha(statusColor, 0.08),
            border: `1px solid ${withAlpha(statusColor, 0.2)}`,
          }}>
            <span style={{
              width: 6, height: 6, borderRadius: '50%', background: statusColor,
              animation: status !== 'ready' && status !== 'error' ? 'pulse 1.5s ease-in-out infinite' : 'none',
            }} />
            <span style={{ fontSize: 10, fontWeight: 600, color: statusColor }}>{statusLabel}</span>
          </div>

          {/* Close */}
          <button
            onClick={() => onOpenChange(false)}
            style={{
              width: 28, height: 28, borderRadius: 6,
              background: 'none', border: `1px solid ${tokens.colors.borderLight}`,
              cursor: 'pointer', color: tokens.colors.textMuted,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.color = tokens.colors.textPrimary;
              e.currentTarget.style.borderColor = tokens.colors.border;
              e.currentTarget.style.background = tokens.colors.surfaceHover;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.color = tokens.colors.textMuted;
              e.currentTarget.style.borderColor = tokens.colors.borderLight;
              e.currentTarget.style.background = 'none';
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* ── Tabs ─── */}
        <div style={{
          display: 'flex', gap: 0,
          borderBottom: `1px solid ${tokens.colors.borderLight}`,
          flexShrink: 0,
          background: tokens.colors.surface,
          padding: '0 16px',
        }}>
          {tabs.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '10px 14px',
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 11, fontWeight: isActive ? 700 : 500,
                  color: isActive ? blue : tokens.colors.textMuted,
                  fontFamily: tokens.fonts.ui,
                  borderBottom: `2px solid ${isActive ? blue : 'transparent'}`,
                  transition: 'all 0.15s',
                  display: 'flex', alignItems: 'center', gap: 5,
                }}
                onMouseEnter={e => {
                  if (!isActive) e.currentTarget.style.color = tokens.colors.textSecondary;
                }}
                onMouseLeave={e => {
                  if (!isActive) e.currentTarget.style.color = tokens.colors.textMuted;
                }}
              >
                {tab.label}
                {tab.count != null && (
                  <span style={{
                    fontSize: 9, fontWeight: 600, fontFamily: tokens.fonts.mono,
                    color: isActive ? blue : tokens.colors.textMuted,
                    background: isActive ? withAlpha(blue, 0.08) : tokens.colors.surfaceAlt,
                    padding: '1px 5px', borderRadius: 4,
                    transition: 'all 0.15s',
                  }}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* ── Tab content ─── */}
        {activeTab === 'activity' && renderActivityTab()}
        {activeTab === 'tools' && renderToolsTab()}
        {activeTab === 'context' && renderContextTab()}
        {activeTab === 'system' && renderSystemTab()}
      </div>
    </div>
  );
}
