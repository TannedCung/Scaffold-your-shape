'use client';

import { useRef, useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import {
  ChatBubbleOutlined as CommentIcon,
  ShareOutlined as ShareIcon,
  ThumbUpOutlined as LikeIcon,
} from '@mui/icons-material';
import { useSnackbar } from '@/ui/Snackbar';
import {
  REACTIONS,
  REACTION_TYPES,
  type Activity,
  type ReactionType,
  type SocialSummary,
} from '@/features/activities/model';
import { useShareActivity, useToggleReaction } from '@/features/activities/hooks';
import { ReactionPicker } from '@/features/activities/components/social/ReactionPicker';
import { CommentsDialog } from '@/features/activities/components/social/CommentsDialog';
import { paths } from '@/config/site';

const EMPTY: SocialSummary = {
  reactions: {},
  totalReactions: 0,
  viewerReaction: null,
  commentsCount: 0,
  sharesCount: 0,
};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

const actionSx = {
  color: 'text.secondary',
  fontWeight: 600,
  textTransform: 'none',
  py: 1.25,
  '&:hover': { bgcolor: 'transparent', color: 'primary.main' },
} as const;

/** Reaction/comment/share counts and actions under an activity. */
export function SocialBar({
  activity,
  summary = EMPTY,
}: {
  activity: Activity;
  summary?: SocialSummary;
}) {
  const { showSuccess, showError } = useSnackbar();
  const toggle = useToggleReaction(activity.id);
  const share = useShareActivity(activity.id);
  const [pickerAnchor, setPickerAnchor] = useState<HTMLElement | null>(null);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const react = (type: ReactionType) => {
    setPickerAnchor(null);
    toggle.mutate(type, { onError: (e) => showError(e.message) });
  };

  const copyLink = () => {
    share.mutate(undefined, {
      onSuccess: async () => {
        await navigator.clipboard.writeText(
          `${window.location.origin}${paths.activity(activity.id)}`,
        );
        showSuccess('Link copied!');
      },
      onError: (e) => showError(e.message),
    });
  };

  // Hover intent: keep the picker open while the pointer moves from the button to it.
  const cancelClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = setTimeout(() => setPickerAnchor(null), 400);
  };

  const current = summary.viewerReaction ? REACTIONS[summary.viewerReaction] : null;
  const shown = REACTION_TYPES.filter((t) => summary.reactions[t]?.count).slice(0, 3);

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pt: 1.5,
          borderTop: 1,
          borderColor: 'divider',
          minHeight: 32,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {shown.map((t) => (
            <Typography key={t} component="span" sx={{ fontSize: '1.1em' }}>
              {REACTIONS[t].emoji}
            </Typography>
          ))}
          {summary.totalReactions > 0 && (
            <Typography variant="body2" sx={{ color: 'text.secondary', ml: 0.5 }}>
              {summary.totalReactions}
            </Typography>
          )}
        </Box>
        <Box sx={{ display: 'flex', gap: 2 }}>
          {summary.commentsCount > 0 && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {plural(summary.commentsCount, 'comment')}
            </Typography>
          )}
          {summary.sharesCount > 0 && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {plural(summary.sharesCount, 'share')}
            </Typography>
          )}
        </Box>
      </Box>

      <Box sx={{ display: 'flex', borderTop: 1, borderColor: 'divider', mt: 1 }}>
        <Button
          fullWidth
          onMouseEnter={(e) => {
            cancelClose();
            setPickerAnchor(e.currentTarget);
          }}
          onMouseLeave={scheduleClose}
          onClick={() => react(summary.viewerReaction ?? 'like')}
          disabled={toggle.isPending}
          startIcon={current ? <span>{current.emoji}</span> : <LikeIcon />}
          sx={{ ...actionSx, color: current ? current.color : 'text.secondary' }}
        >
          {current ? current.label : 'Like'}
        </Button>
        <Button
          fullWidth
          onClick={() => setCommentsOpen(true)}
          startIcon={<CommentIcon />}
          sx={actionSx}
        >
          Comment
        </Button>
        <Button
          fullWidth
          onClick={copyLink}
          disabled={share.isPending}
          startIcon={<ShareIcon />}
          sx={actionSx}
        >
          Share
        </Button>
      </Box>

      <ReactionPicker
        anchorEl={pickerAnchor}
        open={!!pickerAnchor}
        onPick={react}
        onMouseEnter={cancelClose}
        onMouseLeave={() => setPickerAnchor(null)}
      />
      <CommentsDialog
        activity={activity}
        open={commentsOpen}
        onClose={() => setCommentsOpen(false)}
      />
    </>
  );
}
