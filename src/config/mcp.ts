// MCP server configuration (Neon + Upstash)
export const mcpConfig = {
  rateLimit: {
    max: parseInt(process.env.MCP_RATE_LIMIT || '10', 10),
    window: process.env.MCP_RATE_WINDOW || '10s',
  },
  openai: {
    maxTokens: parseInt(process.env.MCP_MAX_TOKENS || '4000', 10),
    temperature: parseFloat(process.env.MCP_TEMPERATURE || '0.7'),
  },
  limits: {
    maxActivitiesPerRequest: 50,
    maxProfileUpdatesPerMinute: 10,
    maxSearchResults: 20,
  },
  cache: {
    ttl: 60 * 5,
    maxSize: 1000,
  },
  errors: {
    maxRetries: 3,
    retryDelay: 1000,
  },
  logging: {
    level: process.env.NODE_ENV === 'production' ? 'error' : 'debug',
    format: 'json',
  },
} as const;

export type MCPConfig = typeof mcpConfig;

export function getMCPConfig<T extends keyof MCPConfig>(key: T): MCPConfig[T] {
  return mcpConfig[key];
}
