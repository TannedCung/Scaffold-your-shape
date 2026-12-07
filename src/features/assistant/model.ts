import { z } from 'zod';

/** Body of POST /api/assistant/pili. */
export const AssistantMessageInput = z.strictObject({
  message: z.string().trim().min(1, 'Message is required').max(2000),
});
export type AssistantMessageInput = z.infer<typeof AssistantMessageInput>;

/**
 * One `data:` event of the reply stream. Text events are appended in order; the stream ends with
 * `done`, or with `error` if the assistant failed mid-reply.
 */
const AssistantStreamEvent = z.union([
  z.object({ text: z.string() }),
  z.object({ done: z.literal(true) }),
  z.object({ error: z.string() }),
]);
export type AssistantStreamEvent = z.infer<typeof AssistantStreamEvent>;

const EVENT_SEPARATOR = '\n\n';
const DATA_PREFIX = 'data: ';

/** One SSE frame for `event`. */
export const encodeStreamEvent = (event: AssistantStreamEvent): string =>
  `${DATA_PREFIX}${JSON.stringify(event)}${EVENT_SEPARATOR}`;

/**
 * Splits received text into complete events and the unfinished remainder (`rest`), which the
 * caller prepends to the next chunk. Throws if an event does not match the schema.
 */
export function decodeStreamEvents(buffer: string): {
  events: AssistantStreamEvent[];
  rest: string;
} {
  const frames = buffer.split(EVENT_SEPARATOR);
  const rest = frames.pop() ?? '';
  const events = frames
    .filter((frame) => frame.startsWith(DATA_PREFIX))
    .map((frame) => AssistantStreamEvent.parse(JSON.parse(frame.slice(DATA_PREFIX.length))));
  return { events, rest };
}
