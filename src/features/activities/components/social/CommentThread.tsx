'use client';

import { Avatar, Box, Button, Paper, Typography } from '@mui/material';
import type { ActivityComment } from '@/features/activities/model';
import { formatRelative } from '@/ui/format';

function CommentBubble({ comment, small }: { comment: ActivityComment; small?: boolean }) {
  const size = small ? 28 : 32;
  return (
    <Box sx={{ display: 'flex', gap: 1.5 }}>
      <Avatar src={comment.author.avatarUrl ?? undefined} sx={{ width: size, height: size }}>
        {comment.author.name[0]}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Paper elevation={0} sx={{ p: 1.5, bgcolor: 'brand.well', borderRadius: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {comment.author.name}
          </Typography>
          <Typography variant="body2" sx={{ whiteSpace: 'pre-line', wordBreak: 'break-word' }}>
            {comment.content}
          </Typography>
        </Paper>
        <Typography variant="caption" sx={{ color: 'text.secondary', ml: 1.5 }}>
          {formatRelative(comment.createdAt)}
        </Typography>
      </Box>
    </Box>
  );
}

/** A top-level comment, its replies, and a reply action. */
export function CommentThread({
  comment,
  onReply,
}: {
  comment: ActivityComment;
  onReply: (comment: ActivityComment) => void;
}) {
  return (
    <Box sx={{ py: 1 }}>
      <CommentBubble comment={comment} />
      <Button size="small" onClick={() => onReply(comment)} sx={{ ml: 5, textTransform: 'none' }}>
        Reply
      </Button>
      {comment.replies.length > 0 && (
        <Box sx={{ ml: 5, display: 'flex', flexDirection: 'column', gap: 1 }}>
          {comment.replies.map((reply) => (
            <CommentBubble key={reply.id} comment={reply} small />
          ))}
        </Box>
      )}
    </Box>
  );
}
