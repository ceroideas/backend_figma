import React from 'react';
import { tokens } from '../../theme/tokens';

interface Props {
  children: React.ReactNode;
  chartTitle?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ChartErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.warn(
      `[ChartErrorBoundary] ${this.props.chartTitle ?? 'Chart'} crashed:`,
      error.message,
      errorInfo.componentStack,
    );
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height: '100%',
            minHeight: 120,
            padding: 24,
            color: tokens.colors.textMuted,
            fontFamily: tokens.fonts.ui,
            textAlign: 'center',
            gap: 8,
          }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={tokens.colors.textMuted} strokeWidth="1.5">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <circle cx="12" cy="16" r="0.5" fill={tokens.colors.textMuted} />
          </svg>
          <div style={{ fontSize: 13, fontWeight: 500 }}>
            Chart failed to render
          </div>
          <div style={{ fontSize: 11, opacity: 0.7, maxWidth: 260 }}>
            {this.state.error?.message ?? 'An unexpected error occurred'}
          </div>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{
              marginTop: 4,
              padding: '4px 12px',
              fontSize: 11,
              fontFamily: tokens.fonts.ui,
              color: tokens.colors.textSecondary,
              background: 'none',
              border: `1px solid ${tokens.colors.borderLight}`,
              borderRadius: 4,
              cursor: 'pointer',
            }}
          >
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
