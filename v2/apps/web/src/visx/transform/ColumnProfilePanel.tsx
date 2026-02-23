import React, { useState } from 'react';
import type { ColumnProfile } from '@core/data';

const TYPE_COLORS: Record<string, string> = {
  number: '#01a2d9',
  date: '#3a9a6e',
  string: '#d4a340',
  boolean: '#7e6bae',
};

function fmt(n: number | undefined): string {
  if (n == null) return '—';
  if (Number.isInteger(n)) return n.toLocaleString();
  return n.toFixed(2);
}

function NumericDetail({ profile, tokens }: { profile: ColumnProfile; tokens: Record<string, any> }) {
  const stats = [
    ['Min', fmt(profile.min)],
    ['Max', fmt(profile.max)],
    ['Mean', fmt(profile.mean)],
    ['Median', fmt(profile.median)],
    ['Q1', fmt(profile.q1)],
    ['Q3', fmt(profile.q3)],
    ['IQR', fmt(profile.iqr)],
    ['Std Dev', fmt(profile.stddev)],
    ['Sum', fmt(profile.sum)],
    ['Nulls', String(profile.nullCount)],
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 12px', fontSize: 11 }}>
      {stats.map(([label, val]) => (
        <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '1px 0' }}>
          <span style={{ color: tokens.colors?.textMuted || '#888' }}>{label}</span>
          <span style={{ color: tokens.colors?.textPrimary || '#1a1a1a', fontVariantNumeric: 'tabular-nums' }}>{val}</span>
        </div>
      ))}
    </div>
  );
}

function StringDetail({ profile, tokens }: { profile: ColumnProfile; tokens: Record<string, any> }) {
  const maxCount = profile.topValues?.[0]?.count ?? 1;

  return (
    <div style={{ fontSize: 11 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span style={{ color: tokens.colors?.textMuted || '#888' }}>Unique values</span>
        <span style={{ color: tokens.colors?.textPrimary || '#1a1a1a' }}>{profile.cardinality}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <span style={{ color: tokens.colors?.textMuted || '#888' }}>Nulls</span>
        <span style={{ color: tokens.colors?.textPrimary || '#1a1a1a' }}>{profile.nullCount}</span>
      </div>
      {profile.topValues && profile.topValues.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', color: tokens.colors?.textMuted || '#888' }}>
            Top values
          </span>
          {profile.topValues.map(tv => (
            <div key={tv.value} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{
                flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                color: tokens.colors?.textPrimary || '#1a1a1a',
              }}>
                {tv.value}
              </span>
              <div style={{
                width: 60, height: 6, background: `${tokens.colors?.border || '#e0e0e0'}`,
                borderRadius: 1, overflow: 'hidden', flexShrink: 0,
              }}>
                <div style={{
                  width: `${(tv.count / maxCount) * 100}%`, height: '100%',
                  background: TYPE_COLORS.string,
                  borderRadius: 1,
                }} />
              </div>
              <span style={{
                fontSize: 10, color: tokens.colors?.textMuted || '#888',
                minWidth: 32, textAlign: 'right', fontVariantNumeric: 'tabular-nums',
              }}>
                {tv.pct}%
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function DateDetail({ profile, tokens }: { profile: ColumnProfile; tokens: Record<string, any> }) {
  const stats: [string, string][] = [];
  if (profile.dateMin && profile.dateMax) {
    stats.push(['Range', `${profile.dateMin.toLocaleDateString()} — ${profile.dateMax.toLocaleDateString()}`]);
  }
  if (profile.granularity) {
    stats.push(['Granularity', profile.granularity]);
  }
  stats.push(['Nulls', String(profile.nullCount)]);

  return (
    <div style={{ fontSize: 11, display: 'flex', flexDirection: 'column', gap: 2 }}>
      {stats.map(([label, val]) => (
        <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: tokens.colors?.textMuted || '#888' }}>{label}</span>
          <span style={{ color: tokens.colors?.textPrimary || '#1a1a1a' }}>{val}</span>
        </div>
      ))}
    </div>
  );
}

function profileSummary(p: ColumnProfile): string {
  if (p.inferredType === 'number') {
    if (p.min != null && p.max != null) return `${fmt(p.min)} → ${fmt(p.max)}`;
    return '';
  }
  if (p.inferredType === 'date') {
    const parts: string[] = [];
    if (p.dateMin && p.dateMax) {
      parts.push(`${p.dateMin.getFullYear()}→${p.dateMax.getFullYear()}`);
    }
    if (p.granularity) parts.push(p.granularity);
    return parts.join(' ');
  }
  if (p.cardinality != null) return `${p.cardinality} unique`;
  return '';
}

export function ColumnProfilePanel({
  profiles,
  tokens,
}: {
  profiles: ColumnProfile[];
  tokens: Record<string, any>;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div style={{ padding: '12px 16px', borderBottom: `1px solid ${tokens.colors?.border || '#e0e0e0'}` }}>
      <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: tokens.colors?.textSecondary || '#4a4a4a', marginBottom: 8 }}>
        Columns
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {profiles.map(p => {
          const isExpanded = expanded === p.key;
          return (
            <div key={p.key}>
              <div
                onClick={() => setExpanded(isExpanded ? null : p.key)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, fontSize: 12,
                  cursor: 'pointer', padding: '3px 0',
                  borderRadius: 2,
                }}
              >
                <span style={{
                  display: 'inline-block', padding: '1px 5px', fontSize: 9, fontWeight: 700,
                  letterSpacing: '0.02em', borderRadius: 2,
                  color: TYPE_COLORS[p.inferredType] || tokens.colors?.textMuted || '#888',
                  background: `${TYPE_COLORS[p.inferredType] || '#888'}15`,
                  minWidth: 44, textAlign: 'center',
                }}>
                  {p.inferredType}
                </span>
                <span style={{ fontWeight: 500, color: tokens.colors?.textPrimary || '#1a1a1a' }}>{p.key}</span>
                <span style={{ fontSize: 10, color: tokens.colors?.textMuted || '#888', marginLeft: 'auto' }}>
                  {profileSummary(p)}
                </span>
                <span style={{
                  fontSize: 10, color: tokens.colors?.textMuted || '#888',
                  transform: isExpanded ? 'rotate(90deg)' : 'none',
                  transition: 'transform 150ms ease',
                }}>
                  ›
                </span>
              </div>
              {isExpanded && (
                <div style={{
                  padding: '6px 0 8px 52px',
                  borderBottom: `1px solid ${tokens.colors?.borderLight || tokens.colors?.border || '#e0e0e0'}`,
                }}>
                  {p.inferredType === 'number' && <NumericDetail profile={p} tokens={tokens} />}
                  {p.inferredType === 'string' && <StringDetail profile={p} tokens={tokens} />}
                  {p.inferredType === 'boolean' && <StringDetail profile={p} tokens={tokens} />}
                  {p.inferredType === 'date' && <DateDetail profile={p} tokens={tokens} />}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
