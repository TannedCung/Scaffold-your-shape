'use client';

import { useEffect, useRef } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import type { ChatMessage } from '@/features/assistant/hooks';
import ChatMessageBubble, { bubbleSx } from '@/features/assistant/components/ChatMessageBubble';

const TYPING_DOT_DELAYS = ['0s', '0.2s', '0.4s'];

function ThinkingIndicator() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 1.5 }}>
      <Paper elevation={0} sx={bubbleSx(false)}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {TYPING_DOT_DELAYS.map((delay) => (
              <Box
                key={delay}
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  animation: 'typing 1.4s infinite ease-in-out',
                  animationDelay: delay,
                  '@keyframes typing': { '0%, 80%, 100%': { opacity: 0.3 }, '40%': { opacity: 1 } },
                }}
              />
            ))}
          </Box>
          <Typography variant="body2" sx={{ fontStyle: 'italic', opacity: 0.7 }}>
            Pili is thinking... 🤔
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}

/** The conversation, scrolled to the newest message; the reply being streamed shows a typing indicator until text arrives. */
export default function ChatMessageList({
  messages,
  streamingId,
}: {
  messages: ChatMessage[];
  streamingId: string | null;
}) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2 }}>
      {messages.map((m) =>
        m.id === streamingId && !m.text ? (
          <ThinkingIndicator key={m.id} />
        ) : (
          <ChatMessageBubble key={m.id} message={m} streaming={m.id === streamingId} />
        ),
      )}
      <div ref={endRef} />
    </Box>
  );
}
