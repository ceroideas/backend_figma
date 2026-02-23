import React, { useState } from 'react';
import { useTheme } from '@core/theme';

interface FeedbackButtonsProps {
  messageId: string;
  threadId: string;
}

type FeedbackCategory = 'wrong_chart' | 'bad_data' | 'helpful' | 'off_topic' | 'incomplete' | 'excellent';

const DOWN_CATEGORIES: { value: FeedbackCategory; label: string }[] = [
  { value: 'wrong_chart', label: 'Wrong chart' },
  { value: 'bad_data', label: 'Bad data' },
  { value: 'off_topic', label: 'Off topic' },
  { value: 'incomplete', label: 'Incomplete' },
];

const UP_CATEGORIES: { value: FeedbackCategory; label: string }[] = [
  { value: 'helpful', label: 'Helpful' },
  { value: 'excellent', label: 'Excellent' },
];

export function FeedbackButtons({ messageId, threadId }: FeedbackButtonsProps) {
  const { tokens } = useTheme();
  const [sent, setSent] = useState<'up' | 'down' | null>(null);
  const [showCategories, setShowCategories] = useState(false);
  const [pendingRating, setPendingRating] = useState<'up' | 'down' | null>(null);

  async function sendFeedback(rating: 'up' | 'down', category?: FeedbackCategory) {
    setSent(rating);
    setShowCategories(false);
    setPendingRating(null);
    try {
      await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId, messageId, rating, category }),
      });
    } catch {
      // silently fail
    }
  }

  function handleFeedback(rating: 'up' | 'down') {
    if (sent) return;
    setPendingRating(rating);
    setShowCategories(true);
  }

  function handleCategorySelect(category: FeedbackCategory) {
    if (pendingRating) sendFeedback(pendingRating, category);
  }

  function handleSkipCategory() {
    if (pendingRating) sendFeedback(pendingRating);
  }

  const btnStyle = (active: boolean): React.CSSProperties => ({
    background: 'none',
    border: 'none',
    cursor: sent ? 'default' : 'pointer',
    padding: '2px 4px',
    fontSize: 14,
    opacity: sent && !active ? 0.3 : 0.6,
    transition: 'opacity 0.15s',
  });

  const categories = pendingRating === 'down' ? DOWN_CATEGORIES : UP_CATEGORIES;

  return (
    <span style={{ display: 'inline-flex', gap: 2, marginLeft: 8, position: 'relative', alignItems: 'center' }}>
      <button
        onClick={() => handleFeedback('up')}
        style={btnStyle(sent === 'up')}
        title="Good response"
        aria-label="Thumbs up"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={sent === 'up' ? tokens.colors.positive : tokens.colors.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z" />
          <path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
        </svg>
      </button>
      <button
        onClick={() => handleFeedback('down')}
        style={btnStyle(sent === 'down')}
        title="Poor response"
        aria-label="Thumbs down"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={sent === 'down' ? tokens.colors.negative : tokens.colors.textMuted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z" />
          <path d="M17 2h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3" />
        </svg>
      </button>

      {showCategories && !sent && (
        <span
          style={{
            display: 'inline-flex',
            gap: 4,
            marginLeft: 4,
            alignItems: 'center',
            animation: 'fadeIn 0.15s ease-out',
          }}
        >
          {categories.map(cat => (
            <button
              key={cat.value}
              onClick={() => handleCategorySelect(cat.value)}
              style={{
                background: tokens.colors.surface,
                border: `1px solid ${tokens.colors.border}`,
                borderRadius: 3,
                padding: '2px 6px',
                fontSize: 11,
                color: tokens.colors.textSecondary,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'background 0.1s, border-color 0.1s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = tokens.colors.textMuted;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = tokens.colors.border;
              }}
            >
              {cat.label}
            </button>
          ))}
          <button
            onClick={handleSkipCategory}
            style={{
              background: 'none',
              border: 'none',
              padding: '2px 4px',
              fontSize: 11,
              color: tokens.colors.textMuted,
              cursor: 'pointer',
            }}
            title="Skip category"
          >
            skip
          </button>
        </span>
      )}
    </span>
  );
}
