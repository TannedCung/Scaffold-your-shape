/** Assistant chat contract: POST /api/assistant/pili body and the events of its SSE response. */
import { z } from 'zod';

export const AssistantMessageInput = z.strictObject({
  message: z.string().trim().min(1, 'Message is required').max(2000),
});
export type AssistantMessageInput = z.infer<typeof AssistantMessageInput>;

/**
 * One `data:` event of the reply stream. Text events are appended in order; the stream ends with
 * `done`, or with `error` if the assistant failed mid-reply.
 */
export type AssistantStreamEvent = { text: string } | { done: true } | { error: string };
