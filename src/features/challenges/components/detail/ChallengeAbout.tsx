'use client';

import type { ReactNode } from 'react';
import { Box, Card, CardContent, Chip, Divider, Stack, Typography } from '@mui/material';
import {
  CalendarToday as CalendarIcon,
  EmojiEvents as TrophyIcon,
  Groups as ClubIcon,
} from '@mui/icons-material';
import { ActivityTypeChip } from '@/features/activities/components/ActivityTypeChip';
import {
  CHALLENGE_TYPES,
  DIFFICULTY_LEVELS,
  REWARD_TYPES,
  type Challenge,
} from '@/features/challenges/model';
import { formatWindow } from '@/features/challenges/components/format';

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
          {title}
        </Typography>
        {children}
      </CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 500 }}>
        {value}
      </Typography>
    </Box>
  );
}

/** Sidebar: description, window, type, reward, rules and facts. */
export function ChallengeAbout({ challenge: c }: { challenge: Challenge }) {
  const facts = [
    { label: 'Participants', value: c.participantCount },
    c.maxParticipants !== null && { label: 'Max participants', value: c.maxParticipants },
    { label: 'Challenge type', value: CHALLENGE_TYPES[c.challengeType] },
    { label: 'Difficulty', value: DIFFICULTY_LEVELS[c.difficultyLevel] },
    { label: 'Visibility', value: c.isPublic ? 'Public' : 'Private' },
    c.creator && { label: 'Created by', value: c.creator.name },
  ].filter((f) => !!f);

  return (
    <Stack spacing={3}>
      <Panel title="About This Challenge">
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2, whiteSpace: 'pre-wrap' }}>
          {c.description}
        </Typography>
        <Stack spacing={1} sx={{ alignItems: 'flex-start' }}>
          <Chip icon={<CalendarIcon />} label={formatWindow(c)} variant="outlined" size="small" />
          {c.activityType ? (
            <ActivityTypeChip type={c.activityType} />
          ) : (
            <Chip label="Any activity" variant="outlined" size="small" />
          )}
          <Chip
            icon={<TrophyIcon />}
            label={`${REWARD_TYPES[c.rewardType]}${c.rewardValue ? `: ${c.rewardValue}` : ''}`}
            variant="outlined"
            size="small"
          />
          {c.club && (
            <Chip icon={<ClubIcon />} label={c.club.name} variant="outlined" size="small" />
          )}
        </Stack>
      </Panel>

      {c.rules && (
        <Panel title="Rules & Guidelines">
          <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
            {c.rules}
          </Typography>
        </Panel>
      )}

      <Panel title="Challenge Stats">
        <Stack spacing={1.5} divider={<Divider />}>
          {facts.map((f) => (
            <Row key={f.label} label={f.label} value={f.value} />
          ))}
        </Stack>
      </Panel>
    </Stack>
  );
}
