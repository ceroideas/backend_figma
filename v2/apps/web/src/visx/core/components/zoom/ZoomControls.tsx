import React from "react";
import { useTheme } from '../../theme/ThemeContext';
import { withAlpha } from '../../theme/tokens';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface ZoomControlsProps {
  isZoomed: boolean;
  onReset: () => void;
  onZoomIn?: () => void;
  onZoomOut?: () => void;
  /** Bottom offset to position below chart area */
  marginBottom?: number;
  /** Right offset */
  marginRight?: number;
}

/* ------------------------------------------------------------------ */
/*  ZoomControls  –  Unified zoom in / out / reset                     */
/* ------------------------------------------------------------------ */

export const ZoomControls: React.FC<ZoomControlsProps> = ({
  isZoomed,
  onReset,
  onZoomIn,
  onZoomOut,
  marginBottom,
  marginRight,
}) => {
  if (!onZoomIn && !onZoomOut) return null;

  const { tokens } = useTheme();
  const primary = tokens.colors.series.blue;

  const btnBase: React.CSSProperties = {
    background: tokens.colors.surfaceHover,
    borderTop: `1px solid ${tokens.colors.border}`,
    borderBottom: `1px solid ${tokens.colors.border}`,
    borderLeft: `1px solid ${tokens.colors.border}`,
    borderRight: `1px solid ${tokens.colors.border}`,
    color: tokens.colors.textPrimary,
    cursor: "pointer",
    fontSize: 13,
    fontWeight: 500,
    fontFamily: tokens.fonts.ui,
    lineHeight: 1,
    padding: 0,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "background 0.12s, border-color 0.12s",
    width: 26,
    height: 26,
  };

  const activeBg = withAlpha(primary, 0.15);
  const activeHoverBg = withAlpha(primary, 0.2);
  const activeBorder = withAlpha(primary, 0.5);
  const hoverBg = tokens.colors.surfaceAlt;

  return (
    <div
      className={`zoom-controls${isZoomed ? " zoom-active" : ""}`}
      style={{
        position: "absolute",
        bottom: (marginBottom ?? 0) + 6,
        right: (marginRight ?? 0) + 6,
        display: "flex",
        gap: 0,
        zIndex: tokens.zIndex.controls,
      }}
    >
      {/* Reset — always rendered for stable layout, invisible when not zoomed */}
      <button
        type="button"
        title="Reset zoom"
        aria-hidden={!isZoomed}
        tabIndex={isZoomed ? 0 : -1}
        onClick={onReset}
        style={{
          ...btnBase,
          width: "auto",
          padding: "0 8px",
          borderRadius: "4px 0 0 4px",
          borderRight: "none",
          visibility: isZoomed ? "visible" : "hidden",
          background: isZoomed ? activeBg : tokens.colors.surfaceHover,
          color: isZoomed ? primary : tokens.colors.textPrimary,
          borderColor: isZoomed ? activeBorder : tokens.colors.border,
        }}
        onMouseEnter={(e) => { if (isZoomed) e.currentTarget.style.background = activeHoverBg; }}
        onMouseLeave={(e) => { if (isZoomed) e.currentTarget.style.background = activeBg; }}
      >
        Reset
      </button>
      {onZoomIn && (
        <button
          type="button"
          title="Zoom in"
          onClick={onZoomIn}
          style={{
            ...btnBase,
            borderRadius: 0,
            borderRight: "none",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = hoverBg; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = tokens.colors.surfaceHover; }}
        >
          +
        </button>
      )}
      {onZoomOut && (
        <button
          type="button"
          title="Zoom out"
          onClick={onZoomOut}
          disabled={!isZoomed}
          style={{
            ...btnBase,
            borderRadius: "0 4px 4px 0",
            opacity: isZoomed ? 1 : 0.35,
            cursor: isZoomed ? "pointer" : "default",
          }}
          onMouseEnter={(e) => { if (isZoomed) e.currentTarget.style.background = hoverBg; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = tokens.colors.surfaceHover; }}
        >
          &minus;
        </button>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Backward-compat alias                                              */
/* ------------------------------------------------------------------ */

/** @deprecated Use ZoomControls instead */
export const ZoomResetButton = ZoomControls;
