// MCP endpoint for the external Pili assistant. Pili must forward the per-user token it receives
// from /api/assistant/pili (`auth_token`) as `Authorization: Bearer <token>`; tools act as that user.
// Rate limiting is done by nginx.
import { NextResponse } from 'next/server';
import { route } from '@/lib/http';
import { CAPABILITIES, SERVER_INFO, handleMcpMessage } from '@/features/mcp/server';

export const POST = route({ auth: 'assistant' }, async ({ user, request }) => {
  const response = await handleMcpMessage(user.id, await request.text());
  return response ? NextResponse.json(response) : new Response(null, { status: 202 });
});

// Public health check: reveals only the server name and capabilities.
export const GET = route({ auth: 'public' }, async () => ({
  status: 'ok',
  serverInfo: SERVER_INFO,
  capabilities: CAPABILITIES,
}));
