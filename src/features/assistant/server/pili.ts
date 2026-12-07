import 'server-only';
import { mintAssistantToken } from '@/lib/auth';
import { env } from '@/lib/env';
import { HttpError } from '@/lib/http';
import { encodeStreamEvent, type AssistantStreamEvent } from '@/features/assistant/model';

// Pili's reply format is not pinned down: it streams SSE (`data:` events holding OpenAI-style
// chunks, `{content}`/`{text}` objects, JSON strings or raw text, ended by `[DONE]`), streams plain
// text, or answers once with JSON. This file is the only place that knows; the browser only ever
// sees `AssistantStreamEvent`s.

const DONE = Symbol('done');
const TEXT_FIELDS = ['content', 'text', 'message', 'response', 'reply'];

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** The assistant text in one Pili payload; null for metadata-only chunks (finish_reason, usage, ...). */
function textOf(payload: unknown): string | null {
  if (typeof payload === 'string') return payload;
  if (!isRecord(payload)) return null;
  if (Array.isArray(payload.choices)) {
    return payload.choices
      .map((choice) => {
        if (!isRecord(choice)) return '';
        const value =
          (isRecord(choice.delta) && choice.delta.content) ||
          (isRecord(choice.message) && choice.message.content) ||
          choice.text;
        return typeof value === 'string' ? value : '';
      })
      .join('');
  }
  for (const field of TEXT_FIELDS) {
    const value = payload[field];
    if (typeof value === 'string') return value;
  }
  return 'data' in payload ? textOf(payload.data) : null;
}

/** Text of one SSE event's data; data that is not JSON is the text itself. */
function eventText(data: string): string | typeof DONE | null {
  if (data.trim() === '[DONE]') return DONE;
  try {
    return textOf(JSON.parse(data));
  } catch {
    return data;
  }
}

async function* decodedChunks(body: NonNullable<Response['body']>): AsyncGenerator<string> {
  const reader = body.pipeThrough(new TextDecoderStream()).getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return;
      yield value;
    }
  } finally {
    await reader.cancel();
  }
}

/** Parses an SSE stream event by event (data lines buffered across chunks, joined by newlines). */
async function* sseText(chunks: AsyncIterable<string>): AsyncGenerator<string> {
  let buffer = '';
  let data: string[] = [];
  const dispatch = () => {
    const text = data.length ? eventText(data.join('\n')) : null;
    data = [];
    return text;
  };
  for await (const chunk of chunks) {
    buffer += chunk;
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const rawLine of lines) {
      const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
      if (line.startsWith('data:')) {
        data.push(line.slice(line.startsWith('data: ') ? 6 : 5));
      } else if (line === '') {
        const text = dispatch();
        if (text === DONE) return;
        if (text) yield text;
      }
    }
  }
  if (buffer.startsWith('data:')) data.push(buffer.slice(buffer.startsWith('data: ') ? 6 : 5));
  const text = dispatch();
  if (text && text !== DONE) yield text;
}

/** Plain-text bodies are either raw text or SSE sent with the wrong content type; sniff which. */
async function* plainText(chunks: AsyncGenerator<string>): AsyncGenerator<string> {
  let head = '';
  while (!head.trim()) {
    const next = await chunks.next();
    if (next.done) break;
    head += next.value;
  }
  const isSse = head.trimStart().startsWith('data:');
  async function* rest() {
    yield isSse ? head.trimStart() : head;
    yield* chunks;
  }
  yield* isSse ? sseText(rest()) : rest();
}

async function* replyText(response: Response): AsyncGenerator<string> {
  const type = response.headers.get('content-type') ?? '';
  if (!response.body) return;
  if (type.includes('text/event-stream')) {
    yield* sseText(decodedChunks(response.body));
  } else if (type.includes('text/plain')) {
    yield* plainText(decodedChunks(response.body));
  } else {
    const text = textOf(await response.json());
    if (text) yield text;
  }
}

async function* replyEvents(response: Response): AsyncGenerator<AssistantStreamEvent> {
  try {
    for await (const text of replyText(response)) if (text) yield { text };
    yield { done: true };
  } catch (error) {
    console.error('Reading the Pili reply failed:', error);
    yield { error: 'The assistant stopped responding. Please try again.' };
  }
}

const unavailable = () => new HttpError(502, 'The AI assistant is unavailable right now');

async function requestReply(userId: string, message: string, signal: AbortSignal) {
  let response: Response;
  try {
    response = await fetch(env.PILI_API_ENDPOINT, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      // Pili forwards `auth_token` to /api/mcp as `Authorization: Bearer <token>`.
      body: JSON.stringify({
        user_id: userId,
        auth_token: await mintAssistantToken(userId),
        message,
        stream: true,
      }),
      signal,
    });
  } catch (error) {
    console.error('Pili request failed:', error);
    throw unavailable();
  }
  if (!response.ok) {
    console.error(`Pili responded ${response.status} ${response.statusText}`);
    throw unavailable();
  }
  return response;
}

/**
 * Sends the user's message to Pili and returns an SSE response of `AssistantStreamEvent`s.
 * `signal` (the incoming request's) cancels the upstream call when the browser goes away.
 */
export async function streamPiliReply(
  userId: string,
  message: string,
  signal: AbortSignal,
): Promise<Response> {
  const events = replyEvents(await requestReply(userId, message, signal));
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async pull(controller) {
      const { value, done } = await events.next();
      if (done) controller.close();
      else controller.enqueue(encoder.encode(encodeStreamEvent(value)));
    },
    async cancel() {
      await events.return(undefined);
    },
  });
  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      // Lets nginx pass events through as they arrive.
      'X-Accel-Buffering': 'no',
    },
  });
}
