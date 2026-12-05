'use client';

import { Fragment } from 'react';
import {
  Avatar,
  Box,
  Divider,
  LinearProgress,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Paper,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { EmojiEvents as TrophyIcon } from '@mui/icons-material';
import { POINTS_UNIT } from '@/features/points/scoring';
import type { LeaderboardEntry } from '@/features/points/model';
import { LeaderboardPodium, medalColor } from '@/features/points/components/LeaderboardPodium';
import { formatPoints, formatQuantity, formatRelative } from '@/ui/format';

/**
 * Ranked participants: a podium for the top three and a list, with the viewer highlighted.
 * Pass `target` to show progress bars (challenges). Loading/error states belong to the caller (DataState).
 */
export function Leaderboard({
  entries,
  currentUserId,
  unit = POINTS_UNIT,
  target,
  emptyMessage = 'No participants yet',
}: {
  entries: LeaderboardEntry[];
  currentUserId?: string;
  /** `points` or the measured unit the scores are in (e.g. a challenge's unit). */
  unit?: string;
  target?: number;
  emptyMessage?: string;
}) {
  const formatScore = (score: number) =>
    unit === POINTS_UNIT ? `${formatPoints(score)} pts` : formatQuantity(score, unit);

  if (entries.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 6 }}>
        <TrophyIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
        <Typography variant="h6" sx={{ color: 'text.secondary' }}>
          {emptyMessage}
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {entries.length >= 3 && (
        <LeaderboardPodium
          entries={entries}
          formatScore={formatScore}
          currentUserId={currentUserId}
        />
      )}
      <Paper elevation={0} sx={{ border: 1, borderColor: 'divider', borderRadius: 3 }}>
        <List disablePadding>
          {entries.map((entry, i) => {
            const medal = medalColor(entry.rank);
            const isMe = entry.userId === currentUserId;
            const progress = target ? Math.min((entry.score / target) * 100, 100) : null;
            return (
              <Fragment key={entry.userId}>
                <ListItem
                  sx={(t) => ({
                    py: 1.5,
                    bgcolor: isMe
                      ? alpha(t.palette.primary.main, 0.08)
                      : medal
                        ? alpha(medal, 0.06)
                        : 'transparent',
                  })}
                >
                  <ListItemAvatar>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 80 }}>
                      {medal ? (
                        <TrophyIcon sx={{ color: medal }} />
                      ) : (
                        <Typography
                          variant="h6"
                          sx={{ fontWeight: 'bold', color: 'text.secondary', width: 24 }}
                        >
                          {entry.rank}
                        </Typography>
                      )}
                      <Avatar
                        src={entry.avatarUrl ?? undefined}
                        sx={{
                          width: 44,
                          height: 44,
                          border: medal ? 2 : 0,
                          borderColor: medal ?? undefined,
                        }}
                      >
                        {entry.name[0]}
                      </Avatar>
                    </Box>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Typography sx={{ fontWeight: medal || isMe ? 'bold' : 'medium' }}>
                        {entry.name}
                        {isMe && ' (you)'}
                      </Typography>
                    }
                    secondary={
                      <Box component="span" sx={{ display: 'block', mt: 0.5 }}>
                        <Box
                          component="span"
                          sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}
                        >
                          <Typography component="span" variant="body2" sx={{ fontWeight: 600 }}>
                            {formatScore(entry.score)}
                            {progress !== null && ` (${Math.round(progress)}%)`}
                          </Typography>
                          <Typography
                            component="span"
                            variant="caption"
                            sx={{ color: 'text.secondary' }}
                          >
                            {entry.activityCount} activit{entry.activityCount === 1 ? 'y' : 'ies'}
                            {entry.lastActivityAt && ` · ${formatRelative(entry.lastActivityAt)}`}
                          </Typography>
                        </Box>
                        {progress !== null && (
                          <LinearProgress
                            variant="determinate"
                            value={progress}
                            color={progress >= 100 ? 'success' : 'primary'}
                            sx={{ mt: 1, height: 6, borderRadius: 3 }}
                          />
                        )}
                      </Box>
                    }
                  />
                </ListItem>
                {i < entries.length - 1 && <Divider component="li" />}
              </Fragment>
            );
          })}
        </List>
      </Paper>
    </Box>
  );
}
