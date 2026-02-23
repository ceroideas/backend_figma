import React, { useRef, useState, useCallback, useEffect, forwardRef, useImperativeHandle } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme, withAlpha } from '@core/theme';
import type { AttachedFile } from './useFileUpload';

const ACCEPT = '.xlsx,.xls,.csv,.json,.txt,.tsv';

const FILE_TYPE_COLORS: Record<string, string> = {
  '.csv': '#3a9a6e',
  '.xlsx': '#014d64',
  '.xls': '#014d64',
  '.json': '#cc7a3c',
  '.tsv': '#7e6bae',
  '.txt': '#888888',
};

function getExt(name: string): string {
  const dot = name.lastIndexOf('.');
  return dot >= 0 ? name.slice(dot).toLowerCase() : '';
}

export interface ChatInputHandle {
  focus: () => void;
}

export interface ChatInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  variant: 'compact' | 'full';
  disabled?: boolean;
  placeholder?: string;
  files: AttachedFile[];
  onAddFiles: (files: FileList | File[]) => void;
  onRemoveFile: (index: number) => void;
  parsing: boolean;
  fileError?: string | null;
}

export const ChatInput = forwardRef<ChatInputHandle, ChatInputProps>(function ChatInput(
  { value, onChange, onSend, variant, disabled, placeholder, files, onAddFiles, onRemoveFile, parsing, fileError },
  ref,
) {
  const { tokens } = useTheme();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [focused, setFocused] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const prevErrorRef = useRef<string | null | undefined>(null);

  useEffect(() => {
    if (fileError && fileError !== prevErrorRef.current) {
      setShakeKey(k => k + 1);
    }
    prevErrorRef.current = fileError;
  }, [fileError]);

  const full = variant === 'full';
  const maxH = full ? 200 : 140;
  const accent = tokens.colors.accent;
  const blue = tokens.colors.series.blue;

  useImperativeHandle(ref, () => ({
    focus: () => textareaRef.current?.focus(),
  }));

  const resize = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, maxH) + 'px';
  }, [maxH]);

  useEffect(() => { resize(); }, [value, resize]);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && !parsing) onSend();
    }
    if (e.key === 'Escape' && files.length > 0) {
      files.forEach((_, i) => onRemoveFile(i));
    }
  }

  function handleDragOver(e: React.DragEvent) { e.preventDefault(); e.stopPropagation(); setDragOver(true); }
  function handleDragLeave(e: React.DragEvent) { e.preventDefault(); e.stopPropagation(); setDragOver(false); }
  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); e.stopPropagation(); setDragOver(false);
    if (e.dataTransfer.files.length > 0) onAddFiles(e.dataTransfer.files);
  }
  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) onAddFiles(e.target.files);
    e.target.value = '';
  }

  const canSend = !disabled && !parsing && (value.trim() || files.some(f => f.status === 'ready'));
  const hasContent = !!(value.trim() || files.length > 0);

  const borderColor = fileError
    ? tokens.colors.negative
    : focused
      ? tokens.colors.border
      : tokens.colors.borderLight;

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', flex: 1, position: 'relative' }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Drag overlay */}
      <AnimatePresence>
        {dragOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            style={{
              position: 'absolute', inset: -4, zIndex: 10,
              border: `2px dashed ${blue}`,
              background: withAlpha(blue, 0.04),
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <div style={{ textAlign: 'center', color: blue, fontSize: 13, fontWeight: 600 }}>
              <div>Drop files here</div>
              <div style={{ fontSize: 11, fontWeight: 400, opacity: 0.6, marginTop: 2 }}>XLS, CSV, JSON, TXT</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main container — sharp, editorial */}
      <div style={{
        background: tokens.colors.surface,
        border: `1px solid ${borderColor}`,
        borderTop: focused ? `2px solid ${accent}` : `1px solid ${borderColor}`,
        boxShadow: focused
          ? `0 2px 8px rgba(0,0,0,0.06)`
          : `0 1px 3px rgba(0,0,0,0.03)`,
        transition: 'border-color 0.15s, box-shadow 0.2s',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* File chips inside container */}
        <AnimatePresence>
          {files.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.15 }}
              style={{
                display: 'flex', flexWrap: 'wrap', gap: 6,
                padding: full ? '10px 14px 6px' : '8px 10px 4px',
                borderBottom: `1px solid ${tokens.colors.borderLight}`,
                overflow: 'hidden',
              }}
            >
              {files.map((f, i) => {
                const ext = getExt(f.name);
                const color = FILE_TYPE_COLORS[ext] ?? '#888';
                const isParsing = f.status === 'parsing';
                const isError = f.status === 'error';
                return (
                  <motion.div
                    key={`${f.name}-${i}`}
                    initial={{ opacity: 0, y: 6, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      background: isError ? withAlpha(tokens.colors.negative, 0.06) : tokens.colors.surfaceAlt,
                      border: `1px solid ${isError ? withAlpha(tokens.colors.negative, 0.2) : tokens.colors.borderLight}`,
                      padding: '3px 7px', fontSize: 11,
                      color: tokens.colors.textSecondary,
                      animation: isParsing ? 'chatFilePulse 1.2s ease-in-out infinite' : undefined,
                    }}
                  >
                    <span style={{
                      fontSize: 9, fontWeight: 700, color: '#fff',
                      background: color, padding: '1px 4px',
                      textTransform: 'uppercase', letterSpacing: '0.03em',
                    }}>{ext.replace('.', '')}</span>
                    <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {f.name}
                    </span>
                    <span style={{ fontSize: 10, color: isError ? tokens.colors.negative : tokens.colors.textMuted }}>
                      {isParsing ? 'Parsing...' : isError ? 'Error' : `${f.rows.length} rows`}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveFile(i)}
                      aria-label={`Remove ${f.name}`}
                      style={{
                        background: 'none', border: 'none', padding: '0 2px',
                        cursor: 'pointer', color: tokens.colors.textMuted,
                        fontSize: 14, lineHeight: 1,
                        transition: 'color 0.15s',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.color = tokens.colors.negative; }}
                      onMouseLeave={e => { e.currentTarget.style.color = tokens.colors.textMuted; }}
                    >&times;</button>
                  </motion.div>
                );
              })}
              <style>{`
                @keyframes chatFilePulse {
                  0%, 100% { opacity: 1; box-shadow: 0 0 0 0 ${withAlpha(blue, 0)}; }
                  50% { opacity: 0.7; box-shadow: 0 0 0 3px ${withAlpha(blue, 0.1)}; }
                }
              `}</style>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input row */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 0,
        }}>
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={value}
            onChange={e => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onInput={resize}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder ?? 'Describe your data or ask a question...'}
            disabled={disabled}
            rows={1}
            data-testid="chat-input"
            style={{
              flex: 1,
              border: 'none',
              padding: full ? '12px 0 12px 16px' : '10px 0 10px 12px',
              fontSize: full ? 14 : 13,
              fontFamily: tokens.fonts.ui,
              outline: 'none',
              color: tokens.colors.textPrimary,
              background: 'transparent',
              resize: 'none',
              minHeight: full ? 44 : 38,
              maxHeight: maxH,
              lineHeight: '1.5',
            }}
          />

          {/* Action buttons — right side */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            padding: full ? '0 8px 8px 0' : '0 6px 6px 0',
            flexShrink: 0,
          }}>
            {/* Attach button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              aria-label="Attach file"
              style={{
                width: full ? 32 : 28,
                height: full ? 32 : 28,
                border: 'none',
                background: 'transparent',
                color: tokens.colors.textMuted,
                cursor: disabled ? 'default' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                opacity: disabled ? 0.35 : 1,
                transition: 'color 0.15s',
              }}
              onMouseEnter={e => { if (!disabled) e.currentTarget.style.color = tokens.colors.textSecondary; }}
              onMouseLeave={e => { e.currentTarget.style.color = tokens.colors.textMuted; }}
            >
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
            </button>

            {/* Send button — appears with content */}
            <AnimatePresence>
              {hasContent && (
                <motion.button
                  data-testid="chat-send"
                  type="button"
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.12 }}
                  whileHover={canSend ? { scale: 1.06 } : undefined}
                  whileTap={canSend ? { scale: 0.94 } : undefined}
                  style={{
                    width: full ? 32 : 28,
                    height: full ? 32 : 28,
                    border: 'none',
                    background: canSend ? accent : withAlpha(accent, 0.25),
                    color: '#fff',
                    cursor: canSend ? 'pointer' : 'default',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'background-color 0.15s',
                  }}
                  disabled={!canSend}
                  onClick={onSend}
                >
                  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="19" x2="12" y2="5" />
                    <polyline points="5 12 12 5 19 12" />
                  </svg>
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept={ACCEPT}
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />

      {/* File error with shake */}
      <AnimatePresence>
        {fileError && (
          <motion.div
            key={shakeKey}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0, x: [0, -4, 4, -3, 3, -1, 1, 0] }}
            exit={{ opacity: 0, y: 4 }}
            transition={{
              opacity: { duration: 0.15 },
              x: { duration: 0.4, ease: 'easeOut' },
            }}
            style={{
              marginTop: 6, fontSize: 11,
              color: tokens.colors.negative,
              padding: '5px 10px',
              display: 'flex', alignItems: 'center', gap: 5,
              background: withAlpha(tokens.colors.negative, 0.06),
              border: `1px solid ${withAlpha(tokens.colors.negative, 0.12)}`,
            }}
          >
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6.86 1.58L1.21 11.5a1.33 1.33 0 0 0 1.14 2h11.3a1.33 1.33 0 0 0 1.14-2L9.14 1.58a1.33 1.33 0 0 0-2.28 0z" />
              <line x1="8" y1="6" x2="8" y2="8.67" />
              <circle cx="8" cy="11" r="0.5" fill="currentColor" />
            </svg>
            {fileError}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
