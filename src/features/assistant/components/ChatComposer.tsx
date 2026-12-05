'use client';

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Box, IconButton, TextField } from '@mui/material';
import { alpha } from '@mui/material/styles';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import SendIcon from '@mui/icons-material/Send';
import EmojiPicker from '@/features/assistant/components/EmojiPicker';

/**
 * Message input: Enter sends, Shift+Enter adds a line, ↑/↓ walk through `history`
 * (the user's earlier messages, newest first) when the input is empty or already browsing it.
 */
export default function ChatComposer({
  onSend,
  disabled,
  history,
}: {
  onSend: (text: string) => void;
  disabled: boolean;
  history: string[];
}) {
  const [text, setText] = useState('');
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [emojiAnchor, setEmojiAnchor] = useState<HTMLElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const caretRef = useRef<number | null>(null);

  useEffect(() => {
    if (!disabled) inputRef.current?.focus();
  }, [disabled]);

  useLayoutEffect(() => {
    const caret = caretRef.current;
    if (caret === null || !inputRef.current) return;
    caretRef.current = null;
    inputRef.current.focus();
    inputRef.current.setSelectionRange(caret, caret);
  }, [text]);

  const submit = () => {
    if (!text.trim() || disabled) return;
    onSend(text);
    setText('');
    setHistoryIndex(-1);
  };

  const recall = (index: number) => {
    setHistoryIndex(index);
    setText(index < 0 ? '' : history[index]);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const browsing = historyIndex >= 0 || !text;
    if (event.key === 'ArrowUp' && browsing && historyIndex + 1 < history.length) {
      event.preventDefault();
      recall(historyIndex + 1);
    } else if (event.key === 'ArrowDown' && historyIndex >= 0) {
      event.preventDefault();
      recall(historyIndex - 1);
    } else if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    } else if (event.key === 'Escape') {
      setHistoryIndex(-1);
    }
  };

  const insertEmoji = (emoji: string) => {
    const start = inputRef.current?.selectionStart ?? text.length;
    const end = inputRef.current?.selectionEnd ?? start;
    caretRef.current = start + emoji.length;
    setText(text.slice(0, start) + emoji + text.slice(end));
    setEmojiAnchor(null);
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', width: '100%', gap: 1 }}>
      <TextField
        inputRef={inputRef}
        fullWidth
        size="small"
        placeholder="Type your message... (Enter to send, Shift+Enter for new line, ↑↓ for history)"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setHistoryIndex(-1);
        }}
        disabled={disabled}
        onKeyDown={handleKeyDown}
        multiline
        maxRows={4}
        sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
        slotProps={{ htmlInput: { style: { unicodeBidi: 'plaintext' } } }}
      />
      <IconButton
        onClick={(e) => setEmojiAnchor(e.currentTarget)}
        disabled={disabled}
        title="Insert emoji"
        sx={(theme) => ({
          color: 'primary.main',
          '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.06) },
        })}
      >
        <EmojiEmotionsIcon />
      </IconButton>
      <IconButton
        aria-label="Send message"
        onClick={submit}
        disabled={!text.trim() || disabled}
        sx={{
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          '&:hover': { bgcolor: 'primary.dark' },
          '&.Mui-disabled': { bgcolor: 'action.disabledBackground' },
        }}
      >
        <SendIcon />
      </IconButton>
      <EmojiPicker
        anchorEl={emojiAnchor}
        onClose={() => setEmojiAnchor(null)}
        onSelect={insertEmoji}
      />
    </Box>
  );
}
