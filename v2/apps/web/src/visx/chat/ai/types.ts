/** Shared types for the AI chat system */

export interface Thread {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ThreadMessage[];
  componentStates: Record<string, Record<string, unknown>>;
  feedback: FeedbackEvent[];
}

export interface ThreadMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  createdAt: number;
  toolInvocations?: ToolInvocation[];
}

export interface ToolInvocation {
  toolCallId: string;
  toolName: string;
  args: Record<string, unknown>;
  state: 'partial-call' | 'call' | 'result';
  result?: unknown;
}

export type { AIContext } from '@core/types';

export interface ComponentRegistration {
  id: string;
  name: string;
  description: string;
  currentProps: Record<string, unknown>;
}

export interface FeedbackEvent {
  messageId: string;
  rating: 'up' | 'down';
  category?: 'wrong_chart' | 'bad_data' | 'helpful' | 'off_topic' | 'incomplete' | 'excellent';
  comment?: string;
  createdAt: number;
}

export interface MCPServerConfig {
  transport: 'stdio' | 'sse';
  command?: string;
  args?: string[];
  url?: string;
}
