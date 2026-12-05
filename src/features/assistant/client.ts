import { ApiError } from '@/lib/fetcher';
import type { AssistantMessageInput, AssistantStreamEvent } from '@/features/assistant/model';

async function errorOf(response: Response): Promise<ApiError> {
  const data: unknown = await response.json().catch(() => null);
  const message =
    data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
      ? data.error
      : `Request failed (${response.status})`;
  return new ApiError(response.status, message);
}

/** Sends a message to the assistant; `onText` receives each piece of the reply as it streams in. */
export async function streamAssistantReply(
  message: string,
  onText: (text: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const body: AssistantMessageInput = { message };
  const response = await fetch('/api/assistant/pili', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify(body),
    signal,
  });
  if (!response.ok || !response.body) throw await errorOf(response);

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) throw new Error('The assistant reply ended unexpectedly');
      buffer += value;
      const events = buffer.split('\n\n');
      buffer = events.pop() ?? '';
      for (const event of events) {
        if (!event.startsWith('data: ')) continue;
        const data = JSON.parse(event.slice('data: '.length)) as AssistantStreamEvent;
        if ('text' in data) onText(data.text);
        else if ('error' in data) throw new Error(data.error);
        else return;
      }
    }
  } finally {
    await reader.cancel();
  }
}
