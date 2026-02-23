import { createMCPClient } from '@ai-sdk/mcp';
import { getMCPConfigs } from './mcpConfig';

type MCPClient = Awaited<ReturnType<typeof createMCPClient>>;

// Cache MCP clients for the server's lifetime
const clients = new Map<string, MCPClient>();

/**
 * Creates and caches MCP clients, then merges all their tools into one flat object.
 * Returns an empty object if no MCP servers are configured.
 */
export async function getMCPTools(): Promise<Record<string, unknown>> {
  const configs = getMCPConfigs();
  const configEntries = Object.entries(configs);

  if (configEntries.length === 0) return {};

  const allTools: Record<string, unknown> = {};

  for (const [name, config] of configEntries) {
    try {
      if (!clients.has(name)) {
        if (config.transport === 'stdio' && config.command) {
          // Dynamic import of stdio transport (Node.js only)
          const { Experimental_StdioMCPTransport } = await import('@ai-sdk/mcp/mcp-stdio');
          const client = await createMCPClient({
            transport: new Experimental_StdioMCPTransport({
              command: config.command,
              args: config.args,
            }),
          });
          clients.set(name, client);
        }
        // SSE transport would go here if needed
      }

      const client = clients.get(name);
      if (client) {
        const tools = await client.tools();
        Object.assign(allTools, tools);
      }
    } catch (err) {
      console.warn(`[MCP] Failed to initialize ${name}:`, err);
    }
  }

  return allTools;
}

/**
 * Gracefully close all MCP clients (call on server shutdown)
 */
export async function closeMCPClients(): Promise<void> {
  for (const [name, client] of clients) {
    try {
      await client.close();
    } catch (err) {
      console.warn(`[MCP] Failed to close ${name}:`, err);
    }
  }
  clients.clear();
}
