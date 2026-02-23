import React, { useState, useRef, useEffect } from 'react';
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
import { trackChatMessage } from '../lib/analytics';
import { MermaidDiagram } from './MermaidDiagram';

const STARTERS_COMPACT = [
  'Show my quarterly revenue as a bar chart',
  'Visualize market share: Chrome 65%, Firefox 20%, Safari 10%, Edge 5%',
  'Compare costs vs revenue over 6 months',
  'What chart should I use for showing a workflow?',
];

const STARTERS_FULL = [
  'Show quarterly revenue as a bar chart: Q1 120k, Q2 180k, Q3 150k, Q4 210k',
  'Build a SWOT analysis for a family real estate business',
  'Compare market share: Chrome 65%, Firefox 20%, Safari 10%, Edge 5%',
  'Create a funnel chart for our sales pipeline',
  'Show a Gantt chart for a product launch timeline',
  'Visualize department spending with a treemap',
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
}: {
  threads: Array<{ id: string; title: string; updatedAt: number }>;
  activeThreadId: string | null;
  onNewChat: () => void;
  onSwitchThread: (id: string) => void;
  tokens: any;
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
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

  const activeThread = threads.find(t => t.id === activeThreadId);
  const activeTitle = activeThread?.title || 'New conversation';
  const displayTitle = activeTitle.length > 35 ? activeTitle.slice(0, 32) + '...' : activeTitle;
  const recentThreads = threads.slice(0, 8);

  return (
    <div ref={dropdownRef} style={{
      display: 'flex', alignItems: 'center', gap: 4,
      padding: '5px 12px',
      borderBottom: `1px solid ${tokens.colors.borderLight}`,
      background: tokens.colors.surfaceAlt,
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
          width: 22, height: 22, padding: 0,
          background: 'none', border: `1px solid ${tokens.colors.border}`,
          cursor: 'pointer', color: tokens.colors.textMuted, fontSize: 14,
          transition: 'color 0.15s, border-color 0.15s',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = tokens.colors.series.blue;
          e.currentTarget.style.borderColor = tokens.colors.series.blue;
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = tokens.colors.textMuted;
          e.currentTarget.style.borderColor = tokens.colors.border;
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
          width: 22, height: 22, padding: 0,
          border: `1px solid ${tokens.colors.border}`,
          color: tokens.colors.textMuted, textDecoration: 'none',
          transition: 'color 0.15s, border-color 0.15s',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.color = tokens.colors.series.blue;
          e.currentTarget.style.borderColor = tokens.colors.series.blue;
        }}
        onMouseLeave={e => {
          e.currentTarget.style.color = tokens.colors.textMuted;
          e.currentTarget.style.borderColor = tokens.colors.border;
        }}
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 3 21 3 21 9" />
          <line x1="21" y1="3" x2="14" y2="10" />
        </svg>
      </a>

      {/* Dropdown menu */}
      {dropdownOpen && recentThreads.length > 0 && (
        <div style={{
          position: 'absolute', top: '100%', left: 8, right: 8,
          background: tokens.colors.surface,
          border: `1px solid ${tokens.colors.border}`,
          boxShadow: tokens.shadows.card,
          zIndex: 10,
          maxHeight: 260, overflowY: 'auto',
        }}>
          {recentThreads.map(thread => {
            const isActive = thread.id === activeThreadId;
            const threadTitle = thread.title.length > 45 ? thread.title.slice(0, 42) + '...' : thread.title;
            return (
              <button
                key={thread.id}
                onClick={() => { onSwitchThread(thread.id); setDropdownOpen(false); }}
                style={{
                  display: 'block', width: '100%', textAlign: 'left',
                  padding: '7px 10px', border: 'none', cursor: 'pointer',
                  fontFamily: 'inherit', fontSize: 11,
                  color: isActive ? tokens.colors.series.blue : tokens.colors.textPrimary,
                  fontWeight: isActive ? 600 : 400,
                  background: isActive ? `${tokens.colors.series.blue}08` : 'transparent',
                  borderBottom: `1px solid ${tokens.colors.borderLight}`,
                  transition: 'background 0.1s',
                }}
                onMouseEnter={e => {
                  if (!isActive) e.currentTarget.style.background = tokens.colors.surfaceAlt;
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
                <div style={{ fontSize: 9, color: tokens.colors.textMuted, marginTop: 1 }}>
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

  // Thread management
  const handleNewChat = React.useCallback(async () => {
    await createThread('New conversation');
  }, [createThread]);

  const full = variant === 'full';
  const chartWidth = full ? 680 : 580;
  const starters = full ? STARTERS_FULL : STARTERS_COMPACT;

  const threadId = activeThreadId || 'default';

  const transport = React.useMemo(
    () => new DefaultChatTransport({
      api: '/api/chat',
      body: { threadId, context: getContext() },
    }),
    [threadId],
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
    id: threadId,
  });

  // Restore messages from DB on thread switch
  useEffect(() => {
    if (!threadId || threadId === 'default') return;
    let cancelled = false;
    fetch(`/api/threads/${threadId}/messages`)
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!cancelled && data?.messages?.length > 0) {
          setMessages(data.messages);
        }
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [threadId, setMessages]);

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
    if (messages.length === 0 && threadId) {
      const title = msgText.length > 60 ? msgText.slice(0, 57) + '...' : msgText;
      renameThread(threadId, title);
    }

    trackChatMessage(msgText, 'ai');
    sendMessage({ text: msgText });
    setInput('');
    fileUpload.clearAll();
  }

  // --- Variant-aware sizes ---
  const msgPad = full ? '24px' : '12px 14px';
  const inputPad = full ? '12px 24px' : '10px 14px';
  const fontSize = full ? 14 : 13;
  const bubbleRadius = full ? '4px 14px 14px 14px' : '2px 10px 10px 10px';
  const userRadius = full ? '14px 14px 4px 14px' : '10px 10px 2px 10px';
  const maxBubble = full ? '90%' : '95%';
  const maxUser = full ? '75%' : '80%';
  const contentMaxWidth = full ? 780 : undefined;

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
      gap: 8,
      padding: '14px 16px',
      borderBottom: `1px solid ${tokens.colors.border}`,
      background: tokens.colors.surface,
    },
    messages: {
      flex: 1,
      overflowY: 'auto',
      padding: msgPad,
      display: 'flex',
      flexDirection: 'column',
      gap: full ? 16 : 10,
    },
    botBubble: {
      background: full ? 'transparent' : tokens.colors.surface,
      borderRadius: full ? 0 : bubbleRadius,
      padding: full ? '0' : '10px 12px',
      maxWidth: maxBubble,
      boxShadow: full ? 'none' : tokens.shadows.card,
    },
    userBubble: {
      background: tokens.colors.series.blue,
      color: '#fff',
      borderRadius: userRadius,
      padding: full ? '10px 16px' : '8px 12px',
      maxWidth: maxUser,
      alignSelf: 'flex-end',
    },
    msgText: {
      margin: 0,
      fontSize,
      lineHeight: full ? '1.6' : '1.45',
    },
    suggestions: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 6,
      padding: '4px 0',
    },
    chip: {
      display: 'inline-block',
      background: tokens.colors.surface,
      border: `1px solid ${tokens.colors.border}`,
      borderRadius: full ? 8 : 6,
      padding: full ? '10px 14px' : '6px 10px',
      fontSize: full ? 13 : 12,
      lineHeight: full ? '1.4' : '1.3',
      color: tokens.colors.textSecondary,
      cursor: 'pointer',
      textAlign: 'left' as const,
      fontFamily: tokens.fonts.ui,
      transition: 'border-color 0.15s, box-shadow 0.15s, transform 0.15s, color 0.15s',
    },
    inputRow: {
      display: 'flex',
      gap: full ? 10 : 8,
      padding: inputPad,
      borderTop: `1px solid ${tokens.colors.border}`,
      background: tokens.colors.surface,
    },
    error: {
      background: `${tokens.colors.negative}15`,
      border: `1px solid ${tokens.colors.negative}40`,
      borderRadius: 6,
      padding: '8px 12px',
      fontSize: 12,
      color: tokens.colors.negative,
      display: 'flex',
      alignItems: 'center',
      gap: 8,
    },
    retryBtn: {
      background: 'none',
      border: `1px solid ${tokens.colors.negative}60`,
      borderRadius: 4,
      padding: '3px 8px',
      fontSize: 11,
      color: tokens.colors.negative,
      cursor: 'pointer',
      flexShrink: 0,
    },
  };

  const blue = tokens.colors.series.blue;

  const chipHoverHandlers = {
    onMouseEnter: (e: React.MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.style.borderColor = blue;
      e.currentTarget.style.color = tokens.colors.textPrimary;
      e.currentTarget.style.transform = 'translateY(-1px)';
      e.currentTarget.style.boxShadow = `0 2px 6px ${withAlpha(blue, 0.1)}`;
    },
    onMouseLeave: (e: React.MouseEvent<HTMLButtonElement>) => {
      e.currentTarget.style.borderColor = tokens.colors.border;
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
  background: ${tokens.colors.surfaceAlt};
  padding: 1px 4px;
  border-radius: 3px;
  font-size: 0.9em;
}
.chat-markdown blockquote {
  border-left: 3px solid ${tokens.colors.borderLight};
  margin: 0.4em 0;
  padding: 0.2em 0 0.2em 0.8em;
  color: ${tokens.colors.textSecondary};
}
`;

  return (
    <div style={styles.container}>
      <style>{markdownCss}</style>
      {/* Header — compact only */}
      {!full && (
        <>
          <div style={styles.header}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: tokens.colors.positive }} />
            <span style={{ fontSize: 13, fontWeight: 600, color: tokens.colors.textPrimary, letterSpacing: '-0.01em', flex: 1 }}>
              Chart Assistant
            </span>
            <span style={{
              fontSize: 9, fontWeight: 600, color: tokens.colors.series.blue,
              background: `${tokens.colors.series.blue}15`, padding: '2px 6px', borderRadius: 4, letterSpacing: '0.05em',
            }}>AI</span>
            <span style={{
              fontSize: 10, fontWeight: 500, color: tokens.colors.textMuted,
              background: tokens.colors.surfaceAlt, padding: '2px 6px', borderRadius: 4,
            }}>{chartCount} charts</span>
          </div>
          <ThreadBar
            threads={threads}
            activeThreadId={activeThreadId}
            onNewChat={handleNewChat}
            onSwitchThread={switchThread}
            tokens={tokens}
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
                  <FeedbackButtons messageId={msg.id} threadId={threadId} />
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

          // Two-tone only: muted for thinking, primary blue for all artifact work
          const phaseColor = isRendering ? tokens.colors.series.blue : tokens.colors.textMuted;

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
                    border: `1px solid ${tokens.colors.border}`,
                    padding: '2px 8px', fontSize: 10, color: tokens.colors.textMuted, cursor: 'pointer',
                    transition: 'color 0.15s, border-color 0.15s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.color = tokens.colors.negative;
                    e.currentTarget.style.borderColor = tokens.colors.negative;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.color = tokens.colors.textMuted;
                    e.currentTarget.style.borderColor = tokens.colors.border;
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
              background: `linear-gradient(90deg, transparent, ${tokens.colors.series.teal}, transparent)`,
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
          padding: '4px 0 8px', textAlign: 'center',
          fontSize: 11, color: tokens.colors.textMuted, background: tokens.colors.surface,
        }}>
          AI-powered by OpenRouter &middot; {chartCount} chart types available
        </div>
      )}
    </div>
  );
}
