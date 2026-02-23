import type { MCPServerConfig } from './types';

/* eslint-disable @typescript-eslint/no-explicit-any */

function getEnv(key: string): string | undefined {
  const meta = import.meta.env?.[key] as string | undefined;
  if (meta) return meta;
  try { return (globalThis as any).process?.env?.[key]; } catch { return undefined; }
}

/**
 * Returns MCP server configurations based on environment variables.
 * Each server provides additional tools the AI can use.
 *
 * NOTE: Postgres MCP is disabled — custom databaseTools.ts supersedes it
 * with read-only enforcement, rich UI rendering, and schema discovery.
 */
export function getMCPConfigs(): Record<string, MCPServerConfig> {
  const configs: Record<string, MCPServerConfig> = {};

  // Postgres MCP disabled — replaced by custom database tools
  // const postgresUrl = getEnv('POSTGRES_URL');
  // if (postgresUrl) {
  //   configs.postgres = {
  //     transport: 'stdio',
  //     command: 'npx',
  //     args: ['-y', '@modelcontextprotocol/server-postgres', postgresUrl],
  //   };
  // }

  const fetchEnabled = getEnv('MCP_FETCH_ENABLED');
  if (fetchEnabled === 'true' || fetchEnabled === '1') {
    configs.fetch = {
      transport: 'stdio',
      command: 'npx',
      args: ['-y', '@anthropic-ai/fetch-mcp'],
    };
  }

  return configs;
}
