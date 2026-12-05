'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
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

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || streamingId) return;
      const reply = message('assistant', '');
      const setReply = (next: (current: string) => string) =>
        setMessages((all) =>
          all.map((m) => (m.id === reply.id ? { ...m, text: next(m.text) } : m)),
        );

      setMessages((all) => [...all, message('user', content), reply]);
      setStreamingId(reply.id);
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        await streamAssistantReply(
          content,
          (chunk) => setReply((t) => t + chunk),
          controller.signal,
        );
        setReply((t) => t || EMPTY_REPLY_TEXT);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error('Assistant reply failed:', error);
        setReply((t) => (t ? `${t}\n\n_${FAILURE_TEXT}_` : FAILURE_TEXT));
      } finally {
        setStreamingId(null);
      }
    },
    [streamingId],
  );

  return { messages, send, streamingId, isReplying: streamingId !== null };
}
