import 'server-only';
import { z, ZodError } from 'zod';
import { HttpError } from '@/lib/http';
import { RESOURCES, TOOLS } from '@/features/mcp/tools';

export const SERVER_INFO = { name: 'scaffold-your-shape-mcp-server', version: '1.0.0' };
export const CAPABILITIES = { tools: {}, resources: {} };
const PROTOCOL_VERSION = '2024-11-05';

const ERROR = {
  parse: -32700,
  invalidRequest: -32600,
  methodNotFound: -32601,
  invalidParams: -32602,
  internal: -32603,
} as const;

const JsonRpcRequest = z.object({
  jsonrpc: z.literal('2.0'),
  id: z.union([z.string(), z.number(), z.null()]).optional(),
  method: z.string(),
  params: z.record(z.string(), z.unknown()).optional(),
});
type JsonRpcId = string | number | null;

export type JsonRpcResponse =
  | { jsonrpc: '2.0'; id: JsonRpcId; result: unknown }
  | { jsonrpc: '2.0'; id: JsonRpcId; error: { code: number; message: string; data?: unknown } };

class RpcError extends Error {
  constructor(
    readonly code: number,
    message: string,
    readonly data?: unknown,
  ) {
    super(message);
  }
}

const text = (value: unknown) => JSON.stringify(value, null, 2);

async function callTool(userId: string, params: Record<string, unknown> = {}) {
  const name = String(params.name);
  const tool = Object.hasOwn(TOOLS, name) ? TOOLS[name] : undefined;
  if (!tool) throw new RpcError(ERROR.methodNotFound, `Tool not found: ${name}`);
  try {
    return { content: [{ type: 'text', text: text(await tool.call(userId, params.arguments)) }] };
  } catch (error) {
    if (error instanceof ZodError) {
      throw new RpcError(ERROR.invalidParams, 'Invalid params', z.treeifyError(error));
    }
    // Domain errors (bad unit, not found, forbidden) are tool results the model can read and act on.
    if (error instanceof HttpError) {
      return { content: [{ type: 'text', text: error.message }], isError: true };
    }
    throw error;
  }
}

async function readResource(userId: string, params: Record<string, unknown> = {}) {
  const uri = String(params.uri);
  const resource = Object.hasOwn(RESOURCES, uri) ? RESOURCES[uri] : undefined;
  if (!resource) throw new RpcError(ERROR.invalidParams, `Resource not found: ${uri}`);
  return {
    contents: [{ uri, mimeType: 'application/json', text: text(await resource.read(userId)) }],
  };
}

const METHODS: Record<
  string,
  (userId: string, params: Record<string, unknown> | undefined) => Promise<unknown>
> = {
  initialize: async () => ({
    protocolVersion: PROTOCOL_VERSION,
    capabilities: CAPABILITIES,
    serverInfo: SERVER_INFO,
  }),
  ping: async () => ({}),
  'tools/list': async () => ({
    tools: Object.entries(TOOLS).map(([name, t]) => ({
      name,
      description: t.description,
      inputSchema: t.inputSchema,
    })),
  }),
  'tools/call': callTool,
  'resources/list': async () => ({
    resources: Object.entries(RESOURCES).map(([uri, r]) => ({
      uri,
      name: r.name,
      description: r.description,
      mimeType: 'application/json',
    })),
  }),
  'resources/read': readResource,
};

/**
 * Handles one JSON-RPC message for `userId`. Returns null for notifications (no `id`),
 * which get no response body.
 */
export async function handleMcpMessage(
  userId: string,
  raw: string,
): Promise<JsonRpcResponse | null> {
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return { jsonrpc: '2.0', id: null, error: { code: ERROR.parse, message: 'Parse error' } };
  }
  const request = JsonRpcRequest.safeParse(payload);
  if (!request.success) {
    return {
      jsonrpc: '2.0',
      id: null,
      error: { code: ERROR.invalidRequest, message: 'Invalid request' },
    };
  }
  const { id, method, params } = request.data;
  if (id === undefined) return null;

  try {
    const handler = Object.hasOwn(METHODS, method) ? METHODS[method] : undefined;
    if (!handler) throw new RpcError(ERROR.methodNotFound, `Method not found: ${method}`);
    return { jsonrpc: '2.0', id, result: await handler(userId, params) };
  } catch (error) {
    if (error instanceof RpcError) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: error.code, message: error.message, data: error.data },
      };
    }
    console.error(`MCP ${method} failed:`, error);
    return { jsonrpc: '2.0', id, error: { code: ERROR.internal, message: 'Internal error' } };
  }
}
