import React from 'react';

export type LegendShape =
  | 'square'
  | 'circle'
  | 'line'
  | 'dashed-line'
  | 'diamond'
  | 'line-dot'
  | 'ring'
  | 'gradient';

export interface LegendSwatchProps {
  shape: LegendShape;
  color: string;
  secondaryColor?: string;
  dashArray?: string;
  size?: number;
  className?: string;
}

export function LegendSwatch({
  shape,
  color,
  secondaryColor,
  dashArray,
  size = 10,
  className,
}: LegendSwatchProps) {
  const common: React.CSSProperties = {
    display: 'inline-block',
    flexShrink: 0,
  };

  switch (shape) {
    case 'square':
      return (
        <span
          className={className}
          style={{
            ...common,
            width: size,
            height: size,
            borderRadius: 2,
            backgroundColor: color,
          }}
        />
      );

    case 'circle':
      return (
        <span
          className={className}
          style={{
            ...common,
            width: size - 2,
            height: size - 2,
            borderRadius: '50%',
            backgroundColor: color,
          }}
        />
      );

    case 'line':
      return (
        <svg
          className={className}
          width={14}
          height={size}
          style={{ display: 'inline-block', flexShrink: 0 }}
        >
          <line
            x1={0}
            y1={size / 2}
            x2={14}
            y2={size / 2}
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
        </svg>
      );

    case 'dashed-line':
      return (
        <svg
          className={className}
          width={14}
          height={size}
          style={{ display: 'inline-block', flexShrink: 0 }}
        >
          <line
            x1={0}
            y1={size / 2}
            x2={14}
            y2={size / 2}
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
            strokeDasharray={dashArray || '3,2'}
          />
        </svg>
      );

    case 'diamond':
      return (
        <span
          className={className}
          style={{
            ...common,
            width: size - 2,
            height: size - 2,
            backgroundColor: color,
            transform: 'rotate(45deg)',
            borderRadius: 1,
          }}
        />
      );

    case 'line-dot': {
      const dotColor = secondaryColor || color;
      return (
        <svg
          className={className}
          width={14}
          height={size}
          style={{ display: 'inline-block', flexShrink: 0 }}
        >
          <line
            x1={0}
            y1={size / 2}
            x2={14}
            y2={size / 2}
            stroke={color}
            strokeWidth={2}
            strokeLinecap="round"
          />
          <circle cx={7} cy={size / 2} r={2.5} fill={dotColor} />
        </svg>
      );
    }

    case 'ring':
      return (
        <span
          className={className}
          style={{
            ...common,
            width: size - 2,
            height: size - 2,
            borderRadius: '50%',
            border: `2px solid ${color}`,
            backgroundColor: 'transparent',
            boxSizing: 'border-box',
          }}
        />
      );

    case 'gradient': {
      const toColor = secondaryColor || 'transparent';
      return (
        <span
          className={className}
          style={{
            ...common,
            width: size,
            height: size,
            borderRadius: 2,
            background: `linear-gradient(90deg, ${color}, ${toColor})`,
          }}
        />
      );
    }

    default:
      return (
        <span
          className={className}
          style={{
            ...common,
            width: size,
            height: size,
            borderRadius: 2,
            backgroundColor: color,
          }}
        />
      );
  }
}
