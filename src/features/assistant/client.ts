import { apiErrorFrom } from '@/lib/fetcher';
import { decodeStreamEvents, type AssistantMessageInput } from '@/features/assistant/model';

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
  if (!response.ok || !response.body) throw await apiErrorFrom(response);

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) throw new Error('The assistant reply ended unexpectedly');
      const { events, rest } = decodeStreamEvents(buffer + value);
      buffer = rest;
      for (const data of events) {
        if ('text' in data) onText(data.text);
        else if ('error' in data) throw new Error(data.error);
        else return;
      }
    }
  } finally {
    await reader.cancel();
  }
}
