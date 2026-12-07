'use client';

import { useMemo, useState } from 'react';
import {
  Avatar,
  Badge,
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fab,
  IconButton,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import { useAssistantChat } from '@/features/assistant/hooks';
import ChatComposer from '@/features/assistant/components/ChatComposer';
import ChatMessageList from '@/features/assistant/components/ChatMessageList';

const pulse = (name: string, scale: number, low: number, high: number) => ({
  [`@keyframes ${name}`]: {
    '0%': { transform: 'scale(1)', opacity: high },
    '50%': { transform: `scale(${scale})`, opacity: low },
    '100%': { transform: 'scale(1)', opacity: high },
  },
});

/** Floating button that opens the chat with Pili, the AI assistant. */
export default function AssistantChat() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [open, setOpen] = useState(false);
  const { messages, send, streamingId, isReplying } = useAssistantChat();

  const finishedReplies = messages.filter(
    (m) => m.role === 'assistant' && m.id !== streamingId,
  ).length;
  const [readReplies, setReadReplies] = useState(finishedReplies);
  const unread = open ? 0 : finishedReplies - readReplies;

  const history = useMemo(
    () => messages.flatMap((m) => (m.role === 'user' ? [m.text] : [])).reverse(),
    [messages],
  );

  const toggle = () => {
    if (open) setReadReplies(finishedReplies);
    setOpen(!open);
  };

  const primary = theme.palette.primary.main;

  return (
    <>
      <Tooltip title="Chat with our AI Assistant" placement="left">
        <Box sx={{ position: 'fixed', bottom: isMobile ? 70 : 30, right: isMobile ? 20 : 30 }}>
          <Badge
            badgeContent={unread}
            color="error"
            sx={{
              '& .MuiBadge-badge': {
                animation: 'pulse 2s infinite',
                ...pulse('pulse', 1.1, 0.7, 1),
              },
            }}
          >
            <Fab
              color="primary"
              aria-label="chat with AI assistant"
              onClick={toggle}
              sx={{
                '&:hover': { bgcolor: 'primary.dark', transform: 'scale(1.05)' },
                transition: 'all 0.3s ease-in-out',
                boxShadow: `0 4px 20px ${alpha(primary, 0.31)}`,
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${alpha(primary, 0.19)} 0%, transparent 70%)`,
                  animation: open ? 'none' : 'chatbotPulse 3s ease-in-out infinite',
                  zIndex: -1,
                },
                ...pulse('chatbotPulse', 1.3, 0.3, 0.7),
              }}
            >
              {open ? <CloseIcon /> : <SmartToyIcon />}
            </Fab>
          </Badge>
        </Box>
      </Tooltip>

      <Dialog
        open={open}
        onClose={toggle}
        fullScreen={isMobile}
        slotProps={{
          paper: {
            sx: {
              width: isMobile ? '100%' : 400,
              height: isMobile ? '100%' : '80vh',
              maxHeight: isMobile ? '100%' : 700,
              position: 'fixed',
              bottom: isMobile ? 0 : 30,
              right: isMobile ? 0 : 30,
              m: 0,
              borderTopLeftRadius: isMobile ? 0 : theme.shape.borderRadius,
              borderTopRightRadius: isMobile ? 0 : theme.shape.borderRadius,
              borderBottomLeftRadius: 0,
              borderBottomRightRadius: 0,
              display: 'flex',
              flexDirection: 'column',
              bgcolor: 'background.default',
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
            p: 2,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Avatar sx={{ bgcolor: 'primary.contrastText', color: 'primary.main', mr: 1.5 }}>
            <SmartToyIcon />
          </Avatar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 600 }}>
            Pili 🤖
          </Typography>
          <IconButton aria-label="Close chat" onClick={toggle} sx={{ color: 'inherit' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent
          dividers
          sx={{ flexGrow: 1, p: 0, display: 'flex', flexDirection: 'column' }}
        >
          <ChatMessageList messages={messages} streamingId={streamingId} />
        </DialogContent>
        <DialogActions sx={{ p: 1.5, bgcolor: alpha(primary, 0.03), flexWrap: 'nowrap' }}>
          <ChatComposer onSend={send} disabled={isReplying} history={history} />
        </DialogActions>
      </Dialog>
    </>
  );
}
