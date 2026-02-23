import React from 'react';
import { ds } from './docs.styles';

const NAV_ITEMS = [
  { label: 'Architecture', href: '/docs' },
  { label: 'Chart Explorer', href: '/docs/explorer' },
  { label: 'Audit', href: '/docs/audit' },
  { label: 'Changelog', href: '/docs/changelog' },
  { label: 'Cookbook', href: '/docs/cookbook' },
  { label: 'Wiring', href: '/docs/wiring' },
] as const;

export function DocsNav({ activePage }: { activePage: string }) {
  return (
    <nav style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      background: ds.bg,
      borderBottom: `1px solid ${ds.border}`,
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
    }}>
      <div style={{
        maxWidth: ds.maxWidth,
        margin: '0 auto',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        height: 48,
      }}>
        {/* Logo/home link */}
        <a
          href="/"
          style={{
            fontSize: 13,
            fontWeight: 700,
            fontFamily: ds.fontCode,
            color: ds.accent,
            textDecoration: 'none',
            marginRight: 20,
            letterSpacing: '-0.02em',
          }}
        >
          visx
        </a>

        {/* Nav pills */}
        {NAV_ITEMS.map((item) => {
          const isActive = item.href === activePage;
          return (
            <a
              key={item.href}
              href={item.href}
              style={{
                padding: '6px 14px',
                fontSize: 13,
                fontWeight: isActive ? 600 : 400,
                fontFamily: ds.fontBody,
                color: isActive ? ds.accent : ds.textMuted,
                textDecoration: 'none',
                borderRadius: ds.pillRadius,
                background: isActive ? ds.accentMuted : 'transparent',
                transition: `all ${ds.transition.fast}`,
                position: 'relative',
              }}
            >
              {item.label}
              {isActive && (
                <span style={{
                  position: 'absolute',
                  bottom: -7,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 20,
                  height: 2,
                  borderRadius: 1,
                  background: ds.accent,
                }} />
              )}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
