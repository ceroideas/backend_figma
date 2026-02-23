import { createOpenRouter } from '@openrouter/ai-sdk-provider';

let _provider: ReturnType<typeof createOpenRouter> | null = null;

function getEnv(key: string): string | undefined {
  // Astro/Vite loads .env into import.meta.env; process.env has system vars only
  return (import.meta.env?.[key] as string | undefined) ?? process.env[key];
}

function getProvider() {
  if (!_provider) {
    const apiKey = getEnv('OPENROUTER_API_KEY');
    if (!apiKey) throw new Error('OPENROUTER_API_KEY is not set — add it to your .env or hosting environment');
    _provider = createOpenRouter({ apiKey });
  }
  return _provider;
}

export function getModel() {
  const modelName = getModelId();
  return getProvider()(modelName);
}

export function getModelId(): string {
  return getEnv('OPENROUTER_MODEL') || 'anthropic/claude-sonnet-4.6';
}

export function isAIAvailable(): boolean {
  return !!getEnv('OPENROUTER_API_KEY');
}
