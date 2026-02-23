import React from 'react';
import { ds } from './docs.styles';

export function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width={16} height={16} viewBox="0 0 16 16" fill="none"
      style={{
        transform: open ? 'rotate(90deg)' : 'rotate(0deg)',
        transition: `transform ${ds.transition.fast}`,
        flexShrink: 0,
      }}
    >
      <path d="M6 4l4 4-4 4" stroke={ds.textMuted} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SectionHeader({ number, title }: { number: number; title: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 }}>
      <span style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        width: 28, height: 28, borderRadius: 8,
        background: ds.accentMuted, color: ds.accent,
        fontSize: 13, fontWeight: 700, fontFamily: ds.fontCode,
      }}>
        {number}
      </span>
      <h2 style={{
        fontSize: 20, fontWeight: 600, color: ds.text,
        fontFamily: ds.fontBody, letterSpacing: '-0.01em',
      }}>
        {title}
      </h2>
    </div>
  );
}
