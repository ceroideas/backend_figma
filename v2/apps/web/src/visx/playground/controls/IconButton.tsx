import React, { useState } from 'react';
import { useTheme } from '@core/theme';

interface IconButtonProps {
  icon: React.ReactNode;
  tooltip: string;
  onClick: () => void;
  hoverColor?: string;
  active?: boolean;
}

export function IconButton({ icon, tooltip, onClick, hoverColor, active }: IconButtonProps) {
  const { tokens } = useTheme();
  const [hovered, setHovered] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div style={{ position: 'relative', display: 'inline-flex' }}>
      <button
        onClick={onClick}
        onMouseEnter={() => { setHovered(true); setShowTooltip(true); }}
        onMouseLeave={() => { setHovered(false); setShowTooltip(false); }}
        style={{
          width: 32,
          height: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: active
            ? `${tokens.colors.series.blue}18`
            : hovered
              ? tokens.colors.surfaceHover
              : 'none',
          border: `1px solid ${active ? tokens.colors.series.blue : hovered ? tokens.colors.border : 'transparent'}`,
          borderRadius: tokens.radii.md,
          cursor: 'pointer',
          color: active
            ? tokens.colors.series.blue
            : hovered && hoverColor
              ? hoverColor
              : hovered
                ? tokens.colors.textPrimary
                : tokens.colors.textSecondary,
          padding: 0,
          transition: 'all 0.15s',
        }}
      >
        {icon}
      </button>
      {showTooltip && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            marginTop: 6,
            padding: '4px 8px',
            background: tokens.colors.textPrimary,
            color: tokens.colors.surface,
            fontSize: 11,
            fontFamily: tokens.fonts.ui,
            borderRadius: tokens.radii.sm,
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            zIndex: 10,
          }}
        >
          {tooltip}
        </div>
      )}
    </div>
  );
}
