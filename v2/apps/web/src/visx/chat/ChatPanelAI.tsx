import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import ReactMarkdown from 'react-markdown';
import { useTheme, withAlpha } from '@core/theme';
import { useAIContext } from '@core/hooks';
import { useSuggestions } from './useSuggestions';
import { useThread } from './useThread';
import { ZtrisToolRenderer as ToolRenderer } from '@/components/chat/artifacts/ZtrisToolRenderer';
import { FeedbackButtons } from './FeedbackButtons';
import { getRecommendableCharts } from '@core/registry';
import { ChatInput } from './ChatInput';
import type { ChatInputHandle } from './ChatInput';
import { useFileUpload } from './useFileUpload';
import type { AttachedFile } from './useFileUpload';
import { ConversationInfoModal } from './ConversationInfoModal';
import { trackChatMessage } from '../lib/analytics';
import { MermaidDiagram } from './MermaidDiagram';
import { usePathname } from 'next/navigation';
import { trpc } from '@/lib/trpc-client';

const STARTERS_COMPACT = [
  'Build a USALI hotel model for a 150-room property, 2024-2028',
  'Build a SaaS revenue model with MRR, churn, and expansion',
  'Analyze my model — what nodes need better assumptions?',
  'Run a Monte Carlo simulation on the base case',
];

const STARTERS_FULL = [
  'Build a USALI hotel model for a 150-room independent hotel, 2024-2028',
  'Build a SaaS revenue model: MRR, churn rate, expansion, CAC, LTV',
  'Build a real estate development pro forma with construction costs and exit cap rate',
  'Analyze my current model and suggest improvements to the assumptions',
  'Run a Monte Carlo simulation and explain the risk profile',
  'Add optimistic and pessimistic scenarios to my model',
];

/** Centering wrapper — defined at module scope so React sees a stable component type */
function ContentWrap({ maxWidth, style, children }: {
  maxWidth?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  if (!maxWidth) return <>{children}</>;
  return <div style={{ maxWidth, width: '100%', margin: '0 auto', ...style }}>{children}</div>;
}

/** Thread management bar for the compact drawer variant */
function ThreadBar({
  threads,
  activeThreadId,
  onNewChat,
  onSwitchThread,
  tokens,
  messages,
  getContext,
  files,
  status,
}: {
  threads: Array<{ id: string; title: string; createdAt: number; updatedAt: number }>;
  activeThreadId: string | null;
  onNewChat: () => void;
  onSwitchThread: (id: string) => void;
  tokens: any;
  messages: Array<{ id: string; role: string; parts: any[] }>;
  getContext: () => Record<string, unknown>;
  files: AttachedFile[];
  status: string;
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  React.useEffect(() => {
    if (!dropdownOpen) return;
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [dropdownOpen]);

  const activeThread = threads?.find(t => t.id === activeThreadId);
  const activeTitle = activeThread?.title || 'New conversation';
  const displayTitle = activeTitle.length > 35 ? activeTitle.slice(0, 32) + '...' : activeTitle;
  const recentThreads = (threads ?? []).slice(0, 8);

  return (
    <div ref={dropdownRef} style={{
      display: 'flex', alignItems: 'center', gap: 5,
      padding: '6px 14px',
      borderBottom: '1px solid rgba(229,229,229,0.4)',
      background: '#fafafa',
      position: 'relative',
      fontFamily: tokens.fonts.ui,
    }}>
      {/* Thread selector dropdown */}
      <button
        onClick={() => setDropdownOpen(!dropdownOpen)}
        style={{
          display: 'flex', alignItems: 'center', gap: 4,
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: 'inherit', fontSize: 11, color: tokens.colors.textSecondary,
          padding: '2px 6px', flex: 1, textAlign: 'left',
          overflow: 'hidden',
        }}
      >
        <span style={{
          overflow: 'hidden', textOverflow: 'ellipsis',
          whiteSpace: 'nowrap' as const, flex: 1, fontWeight: 500,
        }}>
          {displayTitle}
        </span>
        <span style={{
          fontSize: 8, color: tokens.colors.textMuted,
          transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.15s',
        }}>
          &#9660;
        </span>
      </button>

      {/* New chat button */}
      <button
        onClick={() => { onNewChat(); setDropdownOpen(false); }}
        title="New chat"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 24, height: 24, padding: 0,
          background: 'none', border: '1px solid rgba(229,229,229,0.6)',
          borderRadius: 7,
          cursor: 'pointer', color: '#a3a3a3', fontSize: 14,
          transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = '#0d9488';
          e.currentTarget.style.borderColor = '#99f6e4';
          e.currentTarget.style.background = '#f0fdfa';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = '#a3a3a3';
          e.currentTarget.style.borderColor = 'rgba(229,229,229,0.6)';
          e.currentTarget.style.background = 'none';
        }}
      >
        +
      </button>

      {/* Full page link */}
      <a
        href="/chat"
        title="Open full chat page"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 24, height: 24, padding: 0,
          border: '1px solid rgba(229,229,229,0.6)',
          borderRadius: 7,
          color: '#a3a3a3', textDecoration: 'none',
          transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = '#0d9488';
          e.currentTarget.style.borderColor = '#99f6e4';
          e.currentTarget.style.background = '#f0fdfa';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = '#a3a3a3';
          e.currentTarget.style.borderColor = 'rgba(229,229,229,0.6)';
          e.currentTarget.style.background = 'transparent';
        }}
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 3 21 3 21 9" />
          <line x1="21" y1="3" x2="14" y2="10" />
        </svg>
      </a>

      {/* Computer view button */}
      <button
        onClick={() => setInfoOpen(true)}
        title="Computer view"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: 24, height: 24, padding: 0,
          background: 'none', border: '1px solid rgba(229,229,229,0.6)',
          borderRadius: 7,
          cursor: 'pointer', color: '#a3a3a3',
          transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = '#0d9488';
          e.currentTarget.style.borderColor = '#99f6e4';
          e.currentTarget.style.background = '#f0fdfa';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = '#a3a3a3';
          e.currentTarget.style.borderColor = 'rgba(229,229,229,0.6)';
          e.currentTarget.style.background = 'none';
        }}
      >
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      </button>

      <ConversationInfoModal
        open={infoOpen}
        onOpenChange={setInfoOpen}
        threads={threads}
        activeThreadId={activeThreadId}
        messages={messages}
        getContext={getContext}
        files={files}
        status={status}
        tokens={tokens}
      />

      {/* Dropdown menu */}
      {dropdownOpen && recentThreads.length > 0 && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 4px)', left: 8, right: 8,
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(229,229,229,0.6)',
          boxShadow: '0 12px 32px -4px rgba(0,0,0,0.1), 0 4px 8px -2px rgba(0,0,0,0.05)',
          borderRadius: 12,
          zIndex: 10,
          maxHeight: 280, overflowY: 'auto',
          overflow: 'hidden',
        }}>
          {recentThreads.map((thread, i) => {
            const isActive = thread.id === activeThreadId;
            const threadTitle = thread.title.length > 45 ? thread.title.slice(0, 42) + '...' : thread.title;
            return (
              <button
                key={thread.id}
                onClick={() => { onSwitchThread(thread.id); setDropdownOpen(false); }}
                style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '9px 14px', border: 'none', cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: 11,
                  color: isActive ? '#0d9488' : '#171717',
                  fontWeight: isActive ? 600 : 400,
                  background: isActive ? '#f0fdfa' : 'transparent',
                  borderBottom: i < recentThreads.length - 1 ? '1px solid rgba(229,229,229,0.3)' : 'none',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={e => {
                  if (!isActive) e.currentTarget.style.background = '#fafafa';
                }}
                onMouseLeave={e => {
                  if (!isActive) e.currentTarget.style.background = 'transparent';
                }}
              >
                <div style={{
                  overflow: 'hidden', textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap' as const,
                }}>
                  {threadTitle}
                </div>
                <div style={{ fontSize: 9, color: '#a3a3a3', marginTop: 2 }}>
                  {new Date(thread.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export interface ChatPanelAIProps {
  /** 'compact' = drawer (340px charts), 'full' = full page (680px charts, no header) */
  variant?: 'compact' | 'full';
}

export function ChatPanelAI({ variant = 'compact' }: ChatPanelAIProps) {
  const { tokens } = useTheme();
  const { getContext, setContext } = useAIContext();
  const { threads, activeThreadId, createThread, switchThread, renameThread, refreshThreads } = useThread();
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<ChatInputHandle>(null);
  const fileUpload = useFileUpload();
  const chartCount = React.useMemo(() => getRecommendableCharts().length, []);

  // Detect project slug from URL (e.g., /project/my-hotel-abc123/build)
  const pathname = usePathname();
  const projectSlug = useMemo(() => {
    const match = pathname?.match(/\/project\/([^/]+)/);
    return match?.[1] ?? null;
  }, [pathname]);

  // Fetch project by slug to get the real projectId for the AI context
  const { data: currentProject } = trpc.project.getBySlug.useQuery(
    { slug: projectSlug! },
    { enabled: !!projectSlug },
  );

  // Keep refs for transport body — stable transport avoids useChat re-initialization
  const projectIdRef = useRef<string | null>(null);
  projectIdRef.current = currentProject?.id ?? null;
  const threadIdForApiRef = useRef(activeThreadId);
  threadIdForApiRef.current = activeThreadId;
  const getContextRef = useRef(getContext);
  getContextRef.current = getContext;

  const full = variant === 'full';
  const chartWidth = full ? 680 : 580;
  const starters = full ? STARTERS_FULL : STARTERS_COMPACT;

  // Stable transport — reads latest values from refs, never recreated.
  // This prevents useChat from re-initializing (and clearing its message cache)
  // when activeThreadId changes.
  const transport = React.useMemo(
    () => new DefaultChatTransport({
      api: '/api/chat',
      body: () => {
        const ctx = getContextRef.current();
        const pid = projectIdRef.current;
        const tid = threadIdForApiRef.current;
        return { threadId: tid ?? undefined, context: { ...ctx, ...(pid ? { projectId: pid } : {}) } };
      },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [], // stable — reads from refs
  );

  const {
    messages,
    setMessages,
    sendMessage,
    status,
    error,
    stop,
    regenerate,
  } = useChat({
    transport,
    id: 'ztris-chat', // stable id — messages persist across thread switches
  });

  // Thread management (defined after useChat so it can access stop())
  const handleNewChat = React.useCallback(async () => {
    stop();
    await createThread('New conversation');
  }, [createThread, stop]);

  const handleSwitchThread = React.useCallback((id: string) => {
    stop();
    switchThread(id);
  }, [switchThread, stop]);

  // Load messages when active thread changes
  useEffect(() => {
    if (!activeThreadId) {
      setMessages([]);
      return;
    }
    let cancelled = false;
    fetch(`/api/threads/${activeThreadId}/messages`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (cancelled) return;
        if (data?.messages?.length > 0) {
          setMessages(data.messages);
        } else {
          setMessages([]);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [activeThreadId, setMessages]);

  // Auto-save messages to DB after AI finishes responding.
  // If no thread exists yet, create one silently (direct fetch, no state change),
  // save messages, THEN update activeThreadId. This avoids the race condition
  // where useChat's cache would be cleared before messages are persisted.
  const prevStatusRef = useRef(status);
  // Track latest values in refs for the unmount save safety net
  const messagesRef = useRef(messages);
  const activeThreadIdRef = useRef(activeThreadId);
  const savedCountRef = useRef(0);
  messagesRef.current = messages;
  activeThreadIdRef.current = activeThreadId;

  useEffect(() => {
    const wasActive = prevStatusRef.current !== 'ready' && prevStatusRef.current !== 'error';
    prevStatusRef.current = status;
    if (!wasActive || status !== 'ready' || messages.length === 0) return;

    const saveMessages = async () => {
      let tid = activeThreadId;

      // Auto-create thread on first completed exchange — direct fetch, no state change yet
      if (!tid) {
        const firstUserMsg = messages.find(m => m.role === 'user');
        const firstText = firstUserMsg?.parts
          ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text' && 'text' in p)
          .map(p => p.text)
          .join(' ') || 'New conversation';
        const title = firstText.length > 60 ? firstText.slice(0, 57) + '...' : firstText;
        try {
          const createRes = await fetch('/api/threads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title }),
          });
          if (createRes.ok) {
            const data = await createRes.json();
            tid = data.id;
          }
        } catch {
          return; // Can't save without a thread
        }
      }
      if (!tid) return;

      const serialized = messages.map(m => ({ role: m.role, parts: m.parts }));
      const res = await fetch(`/api/threads/${tid}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: serialized }),
      }).catch(() => null);

      if (res?.ok) {
        savedCountRef.current = messages.length;
        // If we created a new thread, NOW update state (messages are already in DB,
        // so the restore effect will find them when it fires)
        if (tid !== activeThreadId) {
          switchThread(tid);
          refreshThreads();
        }
      } else if (res?.status === 404) {
        // Thread was deleted — create new one and retry
        const firstUserMsg = messages.find(m => m.role === 'user');
        const firstText = firstUserMsg?.parts
          ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text' && 'text' in p)
          .map(p => p.text)
          .join(' ') || 'New conversation';
        const title = firstText.length > 60 ? firstText.slice(0, 57) + '...' : firstText;
        try {
          const createRes = await fetch('/api/threads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title }),
          });
          if (createRes.ok) {
            const data = await createRes.json();
            await fetch(`/api/threads/${data.id}/messages`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ messages: serialized }),
            }).catch(() => null);
            savedCountRef.current = messages.length;
            switchThread(data.id);
            refreshThreads();
          }
        } catch {
          // Give up
        }
      }
    };

    saveMessages();
  }, [status, messages, activeThreadId, switchThread, refreshThreads]);

  // Safety net: save unsaved messages on unmount (e.g. page navigation)
  useEffect(() => {
    return () => {
      const msgs = messagesRef.current;
      const tid = activeThreadIdRef.current;
      if (!tid || msgs.length === 0) return;
      if (msgs.length <= savedCountRef.current) return;
      const serialized = msgs.map(m => ({ role: m.role, parts: m.parts }));
      const payload = JSON.stringify({ messages: serialized });
      const url = `/api/threads/${tid}/messages`;
      if (navigator.sendBeacon) {
        navigator.sendBeacon(url, new Blob([payload], { type: 'application/json' }));
      } else {
        fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: payload, keepalive: true }).catch(() => {});
      }
    };
  }, []);

  const { suggestions } = useSuggestions(messages);
  const isLoading = status !== 'ready' && status !== 'error';

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Expose a global submit function for eval runner (Playwright can't reliably
  // update React controlled component state via DOM manipulation).
  // Only available in development mode to prevent abuse in production.
  useEffect(() => {
    const isDev = import.meta.env?.DEV === true || import.meta.env?.MODE === 'development';
    if (!isDev) return;
    (window as any).__evalSubmit = (text: string) => {
      handleSend(text);
    };
    return () => { delete (window as any).__evalSubmit; };
  });

  function handleSend(text?: string) {
    const raw = (text ?? input).trim();
    const readyFiles = fileUpload.files.filter(f => f.status === 'ready');
    if ((!raw && readyFiles.length === 0) || isLoading) return;

    // Build message text with file context
    let msgText = raw;
    if (readyFiles.length > 0) {
      const summaries = readyFiles.map(f => {
        const cols = f.rows.length > 0 ? Object.keys(f.rows[0]).length : 0;
        return `[Attached: ${f.name} — ${f.rows.length} rows, ${cols} columns]`;
      });
      const prefix = summaries.join('\n');
      msgText = msgText ? `${prefix}\n\n${msgText}` : prefix;

      // Merge all file rows into AI context
      const allRows = readyFiles.flatMap(f => f.rows);
      setContext('attachedData', allRows);
    }

    // Auto-title thread from first message
    if (messages.length === 0 && activeThreadId) {
      const title = msgText.length > 60 ? msgText.slice(0, 57) + '...' : msgText;
      renameThread(activeThreadId, title);
    }

    trackChatMessage(msgText, 'ai');
    sendMessage({ text: msgText });
    setInput('');
    fileUpload.clearAll();
  }

  // --- Variant-aware sizes ---
  const msgPad = full ? '24px' : '14px 16px';
  const inputPad = full ? '12px 24px' : '12px 16px';
  const fontSize = full ? 14 : 13;
  const bubbleRadius = full ? '6px 18px 18px 18px' : '4px 16px 16px 16px';
  const userRadius = full ? '18px 18px 6px 18px' : '16px 16px 4px 16px';
  const maxBubble = full ? '90%' : '95%';
  const maxUser = full ? '75%' : '80%';
  const contentMaxWidth = full ? 780 : undefined;
  const teal500 = '#14b8a6';
  const teal600 = '#0d9488';

  const styles: Record<string, React.CSSProperties> = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      fontFamily: tokens.fonts.ui,
      background: tokens.colors.bg,
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '14px 18px',
      borderBottom: `1px solid rgba(229,229,229,0.5)`,
      background: tokens.colors.surface,
    },
    messages: {
      flex: 1,
      overflowY: 'auto',
      padding: msgPad,
      display: 'flex',
      flexDirection: 'column',
      gap: full ? 16 : 12,
    },
    botBubble: {
      background: full ? 'transparent' : 'rgba(255,255,255,0.7)',
      backdropFilter: full ? 'none' : 'blur(8px)',
      borderRadius: full ? 0 : bubbleRadius,
      padding: full ? '0' : '12px 14px',
      maxWidth: maxBubble,
      boxShadow: full ? 'none' : '0 1px 3px rgba(0,0,0,0.04)',
      border: full ? 'none' : '1px solid rgba(229,229,229,0.3)',
    },
    userBubble: {
      background: `linear-gradient(135deg, ${teal500}, ${teal600})`,
      color: '#fff',
      borderRadius: userRadius,
      padding: full ? '10px 16px' : '10px 14px',
      maxWidth: maxUser,
      alignSelf: 'flex-end',
      boxShadow: `0 2px 8px rgba(20, 184, 166, 0.2)`,
    },
    msgText: {
      margin: 0,
      fontSize,
      lineHeight: full ? '1.6' : '1.5',
    },
    suggestions: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 8,
      padding: '4px 0',
    },
    chip: {
      display: 'inline-block',
      background: 'rgba(255,255,255,0.7)',
      border: `1px solid rgba(229,229,229,0.6)`,
      borderRadius: 12,
      padding: full ? '10px 14px' : '8px 12px',
      fontSize: full ? 13 : 12,
      lineHeight: full ? '1.4' : '1.35',
      color: tokens.colors.textSecondary,
      cursor: 'pointer',
      textAlign: 'left' as const,
      fontFamily: tokens.fonts.ui,
      transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
    },
    inputRow: {
      display: 'flex',
      gap: full ? 10 : 8,
      padding: inputPad,
      borderTop: `1px solid rgba(229,229,229,0.5)`,
      background: tokens.colors.surface,
    },
    error: {
      background: 'rgba(224, 112, 112, 0.08)',
      border: '1px solid rgba(224, 112, 112, 0.25)',
      borderRadius: 12,
      padding: '10px 14px',
      fontSize: 12,
      color: '#E07070',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
    },
    retryBtn: {
      background: 'none',
      border: '1px solid rgba(224, 112, 112, 0.4)',
      borderRadius: 8,
      padding: '4px 10px',
      fontSize: 11,
      color: '#E07070',
      cursor: 'pointer',
      flexShrink: 0,
      transition: 'all 0.15s',
    },
  };

  const blue = tokens.colors.series.blue;

  const chipHoverHandlers = {
    onMouseEnter: (e: React.MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.style.borderColor = teal500;
      e.currentTarget.style.color = tokens.colors.textPrimary;
      e.currentTarget.style.transform = 'translateY(-1px)';
      e.currentTarget.style.boxShadow = `0 3px 10px rgba(20, 184, 166, 0.12)`;
    },
    onMouseLeave: (e: React.MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.style.borderColor = 'rgba(229,229,229,0.6)';
      e.currentTarget.style.color = tokens.colors.textSecondary;
      e.currentTarget.style.transform = 'translateY(0)';
      e.currentTarget.style.boxShadow = 'none';
    },
  };

  // Use ContentWrap (module-scope) directly — inline component defs cause
  // React to unmount/remount children on every render, losing input focus.

  const markdownComponents = React.useMemo(() => ({
    code({ className, children, ...props }: any) {
      if (/language-mermaid/.test(className || '')) {
        return <MermaidDiagram chart={String(children).replace(/\n$/, '')} />;
      }
      return <code className={className} {...props}>{children}</code>;
    },
  }), []);

  const markdownCss = `
.chat-markdown p { margin: 0 0 0.5em; }
.chat-markdown p:last-child { margin-bottom: 0; }
.chat-markdown h1, .chat-markdown h2, .chat-markdown h3 {
  margin: 0.6em 0 0.3em;
  font-size: ${full ? '16px' : '14px'};
  font-weight: 700;
  line-height: 1.3;
  color: ${tokens.colors.textPrimary};
}
.chat-markdown h1 { font-size: ${full ? '18px' : '16px'}; }
.chat-markdown ul, .chat-markdown ol {
  margin: 0.3em 0;
  padding-left: 1.4em;
}
.chat-markdown li { margin-bottom: 0.2em; }
.chat-markdown strong { font-weight: 700; color: ${tokens.colors.textPrimary}; }
.chat-markdown em { font-style: italic; }
.chat-markdown code {
  background: #f5f5f5;
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 0.88em;
  border: 1px solid rgba(229,229,229,0.4);
}
.chat-markdown blockquote {
  border-left: 3px solid #99f6e4;
  margin: 0.4em 0;
  padding: 0.2em 0 0.2em 0.8em;
  color: ${tokens.colors.textSecondary};
  background: #f0fdfa;
  border-radius: 0 8px 8px 0;
}
`;

  return (
    <div style={styles.container}>
      <style>{markdownCss}</style>
      {/* Header — compact only */}
      {!full && (
        <>
          <div style={styles.header}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: teal500, boxShadow: '0 0 8px rgba(20, 184, 166, 0.4)' }} />
            <span style={{ fontSize: 13, fontWeight: 700, color: '#171717', letterSpacing: '-0.02em', flex: 1 }}>
              Chart Assistant
            </span>
            <span style={{
              fontSize: 9, fontWeight: 700, color: teal600,
              background: '#f0fdfa', padding: '3px 8px', borderRadius: 8, letterSpacing: '0.04em',
            }}>AI</span>
            <span style={{
              fontSize: 10, fontWeight: 500, color: '#a3a3a3',
              background: '#f5f5f5', padding: '3px 8px', borderRadius: 8,
            }}>{chartCount} charts</span>
          </div>
          <ThreadBar
            threads={threads}
            activeThreadId={activeThreadId}
            onNewChat={handleNewChat}
            onSwitchThread={handleSwitchThread}
            tokens={tokens}
            messages={messages}
            getContext={getContextRef.current}
            files={fileUpload.files}
            status={status}
          />
        </>
      )}

      {/* Messages */}
      <div data-testid="chat-messages" style={styles.messages}>
        {/* Welcome */}
        {messages.length === 0 && (
          <ContentWrap maxWidth={contentMaxWidth}>
            {full ? (
              // Full-page welcome: centered hero + grid of starters
              <div style={{ textAlign: 'center', marginTop: 60 }}>
                <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.02em', marginBottom: 8 }}>
                  Chart Assistant
                </h1>
                <p style={{ fontSize: 14, color: tokens.colors.textMuted, lineHeight: 1.5, marginBottom: 32 }}>
                  Describe your data or ask a question. I'll pick the best visualization
                  from {chartCount}+ chart types and render it instantly.
                </p>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 8, textAlign: 'left',
                }}>
                  {starters.map((text, i) => (
                    <button key={i} style={styles.chip} {...chipHoverHandlers} onClick={() => handleSend(text)}>{text}</button>
                  ))}
                </div>
              </div>
            ) : (
              // Compact welcome: bubble with list
              <div style={styles.botBubble}>
                <p style={styles.msgText}>
                  Describe your data or ask a question and I'll recommend and render the best chart from our library of {chartCount}+ visualizations.
                </p>
                <div style={{ ...styles.suggestions, marginTop: 8, flexDirection: 'column' }}>
                  <p style={{ margin: 0, fontSize: 11, color: tokens.colors.textMuted, fontWeight: 500 }}>Try:</p>
                  {starters.map((text, i) => (
                    <button key={i} style={styles.chip} {...chipHoverHandlers} onClick={() => handleSend(text)}>{text}</button>
                  ))}
                </div>
              </div>
            )}
          </ContentWrap>
        )}

        {/* Chat messages */}
        <ContentWrap maxWidth={contentMaxWidth}>
          {messages.map((msg) => (
            <div key={msg.id} style={{ marginBottom: full ? 16 : 0 }}>
              {msg.role === 'user' && (
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
                  <div style={styles.userBubble}>
                    <p style={styles.msgText}>
                      {msg.parts?.map((part, i) => {
                        if (part.type === 'text') return <span key={i}>{part.text}</span>;
                        return null;
                      })}
                    </p>
                  </div>
                </div>
              )}

              {msg.role === 'assistant' && (
                <div data-testid="assistant-message" style={styles.botBubble}>
                  {msg.parts?.map((part, i) => {
                    if (part.type === 'text') {
                      return (
                        <div key={i} className="chat-markdown" style={styles.msgText}>
                          <ReactMarkdown components={markdownComponents}>{part.text}</ReactMarkdown>
                        </div>
                      );
                    }
                    if (part.type.startsWith('tool-')) {
                      const toolPart = part as any;
                      return (
                        <ToolRenderer
                          key={toolPart.toolCallId || i}
                          toolName={part.type.replace('tool-', '')}
                          toolCallId={toolPart.toolCallId}
                          state={toolPart.state}
                          input={toolPart.input}
                          output={toolPart.output}
                          width={chartWidth}
                          siblingParts={msg.parts}
                          partIndex={i}
                        />
                      );
                    }
                    return null;
                  })}
                  <FeedbackButtons messageId={msg.id} threadId={activeThreadId ?? ''} />
                </div>
              )}
            </div>
          ))}
        </ContentWrap>

        {/* Loading — context-aware indicator */}
        {isLoading && (() => {
          // Detect current phase from the last assistant message's parts
          const lastMsg = [...messages].reverse().find(m => m.role === 'assistant');
          const parts = lastMsg?.parts ?? [];
          const lastPart = parts[parts.length - 1];
          const hasToolPart = parts.some((p: any) => p.type?.startsWith?.('tool-'));
          const lastToolPart = [...parts].reverse().find((p: any) => p.type?.startsWith?.('tool-')) as any;
          const toolName = lastToolPart?.type?.replace('tool-', '') ?? '';
          const toolState = lastToolPart?.state;

          // Phase detection — two visual states: thinking (muted) vs rendering (accent)
          const isRendering = hasToolPart && toolState !== 'output-available';

          const label = isRendering
            ? toolName === 'render_chart' ? 'Rendering chart'
            : toolName === 'profile_data' ? 'Analyzing data'
            : toolName === 'transform_data' ? 'Transforming data'
            : 'Processing'
            : 'Thinking';

          // Two-tone: muted for thinking, teal for all artifact work
          const phaseColor = isRendering ? '#14b8a6' : tokens.colors.textMuted;

          return (
            <ContentWrap maxWidth={contentMaxWidth}>
              <div data-testid="chat-loading" style={{
                display: 'flex', gap: 8, alignItems: 'center',
                padding: full ? '6px 0' : '10px 12px',
              }}>
                {/* Animated dots */}
                <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }}>
                  {[0, 1, 2].map(i => (
                    <span
                      key={i}
                      style={{
                        width: 4, height: 4,
                        borderRadius: '50%',
                        background: phaseColor,
                        animation: `thinkingDot 1.2s ease-in-out ${i * 0.2}s infinite`,
                      }}
                    />
                  ))}
                </span>

                <span style={{
                  fontSize: 12, color: phaseColor,
                  fontWeight: isRendering ? 600 : 400,
                  letterSpacing: isRendering ? '-0.01em' : undefined,
                }}>
                  {label}
                </span>

                {/* Progress bar for rendering phase */}
                {isRendering && (
                  <span style={{
                    flex: 1, height: 2, maxWidth: 80,
                    background: withAlpha(phaseColor, 0.15),
                    overflow: 'hidden',
                    position: 'relative',
                  }}>
                    <span style={{
                      position: 'absolute', inset: 0,
                      background: phaseColor,
                      animation: 'loadingBar 1.5s ease-in-out infinite',
                      transformOrigin: 'left',
                    }} />
                  </span>
                )}

                <button
                  onClick={stop}
                  style={{
                    marginLeft: 'auto', background: 'none',
                    border: '1px solid rgba(229,229,229,0.6)',
                    borderRadius: 8,
                    padding: '3px 10px', fontSize: 10, color: '#a3a3a3', cursor: 'pointer',
                    transition: 'all 0.2s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.color = '#E07070';
                    e.currentTarget.style.borderColor = 'rgba(224, 112, 112, 0.4)';
                    e.currentTarget.style.background = 'rgba(224, 112, 112, 0.06)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.color = '#a3a3a3';
                    e.currentTarget.style.borderColor = 'rgba(229,229,229,0.6)';
                    e.currentTarget.style.background = 'none';
                  }}
                >
                  Stop
                </button>
              </div>
              <style>{`
                @keyframes thinkingDot {
                  0%, 80%, 100% { transform: scale(0.6); opacity: 0.3; }
                  40% { transform: scale(1); opacity: 1; }
                }
                @keyframes loadingBar {
                  0% { transform: translateX(-100%); }
                  50% { transform: translateX(0%); }
                  100% { transform: translateX(100%); }
                }
              `}</style>
            </ContentWrap>
          );
        })()}

        {/* Error */}
        {error && (
          <ContentWrap maxWidth={contentMaxWidth}>
            <div style={styles.error}>
              <span style={{ flex: 1 }}>Error: {error.message}</span>
              <button style={styles.retryBtn} onClick={() => regenerate()}>Retry</button>
            </div>
          </ContentWrap>
        )}

        {/* Suggestions — only show for the first AI response (messages.length <= 2) */}
        {suggestions.length > 0 && !isLoading && messages.length <= 2 && (
          <ContentWrap maxWidth={contentMaxWidth}>
            <div style={styles.suggestions}>
              {suggestions.map((text, i) => (
                <button key={i} style={styles.chip} {...chipHoverHandlers} onClick={() => handleSend(text)}>{text}</button>
              ))}
            </div>
          </ContentWrap>
        )}

        <div ref={endRef} />
      </div>

      {/* Input */}
      <div style={{ ...styles.inputRow, position: 'relative' }}>
        {isLoading && (
          <>
            <div style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: 2,
              background: `linear-gradient(90deg, transparent, #14b8a6, transparent)`,
              backgroundSize: '200% 100%',
              animation: 'gradientSweep 2s linear infinite',
            }} />
            <style>{`
              @keyframes gradientSweep {
                0% { background-position: -200% 0; }
                100% { background-position: 200% 0; }
              }
            `}</style>
          </>
        )}
        <ContentWrap maxWidth={contentMaxWidth} style={{ display: 'flex', gap: full ? 10 : 8, alignItems: 'flex-end' }}>
          <ChatInput
            ref={inputRef}
            value={input}
            onChange={setInput}
            onSend={() => handleSend()}
            variant={variant}
            disabled={isLoading}
            placeholder="Describe your data, paste numbers, or drop a file..."
            files={fileUpload.files}
            onAddFiles={fileUpload.addFiles}
            onRemoveFile={fileUpload.removeFile}
            parsing={fileUpload.parsing}
            fileError={fileUpload.error}
          />
        </ContentWrap>
      </div>
      {full && (
        <div style={{
          padding: '6px 0 10px', textAlign: 'center',
          fontSize: 11, color: '#a3a3a3', background: tokens.colors.surface,
        }}>
          AI-powered by OpenRouter · {chartCount} chart types available
        </div>
      )}
    </div>
  );
}
