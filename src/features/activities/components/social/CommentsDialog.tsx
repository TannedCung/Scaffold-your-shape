'use client';

import { useState } from 'react';
import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import { Close as CloseIcon, Send as SendIcon } from '@mui/icons-material';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import { DataState } from '@/ui/DataState';
import type { Activity, ActivityComment } from '@/features/activities/model';
import { useAddComment, useComments } from '@/features/activities/hooks';
import { ActivityCard } from '@/features/activities/components/ActivityCard';
import { CommentThread } from '@/features/activities/components/social/CommentThread';

/** The activity with its comments, replies and a comment box. */
export function CommentsDialog({
  activity,
  open,
  onClose,
}: {
  activity: Activity;
  open: boolean;
  onClose: () => void;
}) {
  const { showError } = useSnackbar();
  const comments = useComments(activity.id, open);
  const addComment = useAddComment(activity.id);
  const [content, setContent] = useState('');
  const [replyTo, setReplyTo] = useState<ActivityComment | null>(null);

  const submit = () => {
    const text = content.trim();
    if (!text || addComment.isPending) return;
    addComment.mutate(
      { content: text, parentCommentId: replyTo?.id },
      {
        onSuccess: () => {
          setContent('');
          setReplyTo(null);
        },
        onError: (e) => showError(e.message),
      },
    );
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slotProps={{ paper: { sx: { borderRadius: 3, maxHeight: '90vh' } } }}
    >
      <IconButton
        onClick={onClose}
        aria-label="close"
        sx={{ position: 'absolute', right: 8, top: 8, zIndex: 1 }}
      >
        <CloseIcon />
      </IconButton>
      <DialogContent sx={{ p: 3 }}>
        <ActivityCard activity={activity} compact />
        <Divider sx={{ my: 2 }} />
        <Typography variant="h6" sx={{ mb: 1, fontWeight: 700 }}>
          Comments
        </Typography>
        <Box sx={{ maxHeight: 400, overflow: 'auto', mb: 2 }}>
          <DataState
            query={comments}
            isEmpty={(list) => list.length === 0}
            empty={
              <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
                No comments yet. Be the first to comment!
              </Typography>
            }
          >
            {(list) =>
              list.map((c) => <CommentThread key={c.id} comment={c} onReply={setReplyTo} />)
            }
          </DataState>
        </Box>
        {replyTo && (
          <Chip
            size="small"
            label={`Replying to ${replyTo.author.name}`}
            onDelete={() => setReplyTo(null)}
            sx={{ mb: 1 }}
          />
        )}
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            fullWidth
            size="small"
            placeholder={replyTo ? 'Write a reply...' : 'Write a comment...'}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            disabled={addComment.isPending}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            slotProps={{ htmlInput: { maxLength: 500 } }}
          />
          <IconButton
            color="primary"
            onClick={submit}
            disabled={!content.trim() || addComment.isPending}
            aria-label="send comment"
          >
            <SendIcon />
          </IconButton>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
