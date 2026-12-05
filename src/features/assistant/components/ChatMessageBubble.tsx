'use client';

import { Box, Paper, Typography } from '@mui/material';
import { alpha, type SxProps, type Theme } from '@mui/material/styles';
import type { ChatMessage } from '@/features/assistant/hooks';
import AssistantMarkdown from '@/features/assistant/components/AssistantMarkdown';

const pulse = {
  animation: 'streamingPulse 1s infinite ease-in-out',
  '@keyframes streamingPulse': {
    '0%': { opacity: 0.3, transform: 'scale(1)' },
    '50%': { opacity: 1, transform: 'scale(1.2)' },
    '100%': { opacity: 0.3, transform: 'scale(1)' },
  },
};

/** Bubble shape shared by messages and the typing indicator. */
export const bubbleSx =
  (fromUser: boolean): SxProps<Theme> =>
  (theme) => ({
    p: 1.5,
    maxWidth: '80%',
    position: 'relative',
    boxShadow: theme.shadows[1],
    borderRadius: fromUser ? '15px 15px 5px 15px' : '15px 15px 15px 5px',
    bgcolor: fromUser ? theme.palette.primary.main : alpha(theme.palette.primary.main, 0.06),
    color: fromUser ? theme.palette.primary.contrastText : theme.palette.text.primary,
  });

export default function ChatMessageBubble({
  message,
  streaming,
}: {
  message: ChatMessage;
  streaming: boolean;
}) {
  const fromUser = message.role === 'user';
  return (
    <Box sx={{ display: 'flex', justifyContent: fromUser ? 'flex-end' : 'flex-start', mb: 1.5 }}>
      <Paper elevation={0} sx={bubbleSx(fromUser)}>
        {fromUser ? (
          <Typography
            variant="body2"
            sx={{
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontSize: '0.875rem',
              lineHeight: 1.4,
            }}
          >
            {message.text}
          </Typography>
        ) : (
          <AssistantMarkdown text={message.text} />
        )}
        {streaming && (
          <Box
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              width: 8,
              height: 8,
              borderRadius: '50%',
              bgcolor: 'primary.main',
              ...pulse,
            }}
          />
        )}
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            textAlign: fromUser ? 'right' : 'left',
            fontSize: '0.65rem',
            opacity: 0.7,
            mt: 0.5,
          }}
        >
          {message.sentAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          {streaming && (
            <Box component="span" sx={{ ml: 0.5, fontStyle: 'italic' }}>
              • streaming
            </Box>
          )}
        </Typography>
      </Paper>
    </Box>
  );
}
