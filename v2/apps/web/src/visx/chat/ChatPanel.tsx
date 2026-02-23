import { ChatPanelAI } from './ChatPanelAI';
import { AIContextProvider } from '@core/hooks';

/**
 * Chat panel wrapper — renders AI chat directly.
 * Errors (API key missing, network issues) are handled inline
 * by ChatPanelAI's built-in error state + retry button.
 */
export function ChatPanel() {
  return (
    <AIContextProvider>
      <ChatPanelAI />
    </AIContextProvider>
  );
}
