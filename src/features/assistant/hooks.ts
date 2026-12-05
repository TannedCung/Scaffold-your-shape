'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { streamAssistantReply } from '@/features/assistant/client';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sentAt: Date;
}

const WELCOME_TEXT =
  "Hello! I'm Pili, your AI fitness assistant 🏋️‍♀️ How can I help you with your fitness journey today? 💪";
const EMPTY_REPLY_TEXT = "I'm having trouble generating a response. Please try again. 🤔";
const FAILURE_TEXT =
  "Sorry, I'm having trouble connecting to my brain right now. Please try again in a moment or contact our support team if the issue persists. 😅";

const message = (role: ChatMessage['role'], text: string): ChatMessage => ({
  id: crypto.randomUUID(),
  role,
  text,
  sentAt: new Date(),
});

/** The conversation with Pili: messages, and `send`, which streams the reply into the last message. */
export function useAssistantChat() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    message('assistant', WELCOME_TEXT),
  ]);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const setText = (id: string, next: (current: string) => string) =>
    setMessages((all) => all.map((m) => (m.id === id ? { ...m, text: next(m.text) } : m)));
  const { mutateAsync: streamReply } = useMutation({
    mutationFn: ({
      content,
      replyId,
      signal,
    }: {
      content: string;
      replyId: string;
      signal: AbortSignal;
    }) => streamAssistantReply(content, (chunk) => setText(replyId, (t) => t + chunk), signal),
    // Pili's MCP tools can write activities (`log_activity`), also in a reply that fails later on;
    // data derived from them refreshes either way.
    meta: { domain: 'activities', mayWriteOnFailure: true },
  });

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || streamingId) return;
      const reply = message('assistant', '');
      const setReply = (next: (current: string) => string) => setText(reply.id, next);

      setMessages((all) => [...all, message('user', content), reply]);
      setStreamingId(reply.id);
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        await streamReply({ content, replyId: reply.id, signal: controller.signal });
        setReply((t) => t || EMPTY_REPLY_TEXT);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Assistant reply failed:', error);
        setReply((t) => (t ? `${t}\n\n_${FAILURE_TEXT}_` : FAILURE_TEXT));
      } finally {
        setStreamingId(null);
      }
    },
    [streamingId, streamReply],
  );

  return { messages, send, streamingId, isReplying: streamingId !== null };
}
