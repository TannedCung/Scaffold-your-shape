'use client';

import { Avatar, Badge, Box, Paper, Typography } from '@mui/material';
import { EmojiEvents as TrophyIcon } from '@mui/icons-material';
import { MEDAL } from '@/constants/colors';
import type { LeaderboardEntry } from '@/features/points/model';

/** Medal colour for ranks 1–3, else null. */
export const medalColor = (rank: number): string | null =>
  rank === 1 ? MEDAL.gold : rank === 2 ? MEDAL.silver : rank === 3 ? MEDAL.bronze : null;

// Visual order: 2nd, 1st, 3rd.
const SLOTS = [
  { index: 1, size: 60, offset: 10 },
  { index: 0, size: 80, offset: 0 },
  { index: 2, size: 50, offset: 20 },
];

/** Top-three podium. */
export function LeaderboardPodium({
  entries,
  formatScore,
  currentUserId,
}: {
  entries: LeaderboardEntry[];
  formatScore: (score: number) => string;
  currentUserId?: string;
}) {
  return (
    <Paper elevation={0} sx={{ p: 3, mb: 3, bgcolor: 'brand.tint', borderRadius: 3 }}>
      <Typography variant="h6" sx={{ fontWeight: 'bold', textAlign: 'center', mb: 3 }}>
        Top Performers
      </Typography>
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'end', gap: 3 }}>
        {SLOTS.map(({ index, size, offset }) => {
          const entry = entries[index];
          if (!entry) return null;
          const color = medalColor(entry.rank) ?? MEDAL.bronze;
          const isMe = entry.userId === currentUserId;
          return (
            <Box
              key={entry.userId}
              sx={{ textAlign: 'center', transform: `translateY(${offset}px)` }}
            >
              <Badge
                overlap="circular"
                badgeContent={<TrophyIcon sx={{ fontSize: size / 4, color }} />}
                sx={{ mb: 1 }}
              >
                <Avatar
                  src={entry.avatarUrl ?? undefined}
                  sx={{ width: size, height: size, border: 3, borderColor: color }}
                >
                  {entry.name[0]}
                </Avatar>
              </Badge>
              <Typography
                variant="subtitle2"
                noWrap
                sx={{ fontWeight: 'bold', maxWidth: 100, color: isMe ? 'primary.main' : undefined }}
              >
                {isMe ? 'You' : entry.name}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                {formatScore(entry.score)}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Paper>
  );
}
