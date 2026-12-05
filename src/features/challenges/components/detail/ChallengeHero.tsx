'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Box, Card, CardContent, Chip, IconButton, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  ArrowBack as ArrowBackIcon,
  Flag as FlagIcon,
  Group as GroupIcon,
  Schedule as ScheduleIcon,
  Star as StarIcon,
} from '@mui/icons-material';
import { Reveal } from '@/ui/motion';
import { formatCount } from '@/ui/format';
import {
  CHALLENGE_STATUS_LABELS,
  CHALLENGE_TYPES,
  DIFFICULTY_LEVELS,
  type Challenge,
} from '@/features/challenges/model';
import { formatScore } from '@/features/points/components/format';
import { cssUrl, timeLabel } from '@/features/challenges/components/format';
import { ChallengeProgressPanel } from '@/features/challenges/components/detail/ChallengeProgressPanel';
import { ChallengeActions } from '@/features/challenges/components/detail/ChallengeActions';

/** Banner with title, status, key facts, the viewer's progress and the actions they may take. */
export function ChallengeHero({ challenge: c }: { challenge: Challenge }) {
  const router = useRouter();
  const status = CHALLENGE_STATUS_LABELS[c.status];

  return (
    <Reveal sx={{ mb: 4 }}>
      <Card
        sx={(t) => ({
          position: 'relative',
          color: 'primary.contrastText',
          backgroundImage: [
            `linear-gradient(135deg, ${alpha(t.palette.primary.main, 0.9)} 0%, ${alpha(t.palette.primary.dark, 0.9)} 100%)`,
            c.imageUrl && cssUrl(c.imageUrl),
          ]
            .filter(Boolean)
            .join(', '),
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        })}
      >
        <CardContent sx={{ p: { xs: 3, md: 4 } }}>
          <Stack spacing={3}>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
              <IconButton
                aria-label="back"
                onClick={() => router.back()}
                sx={(t) => ({
                  color: 'inherit',
                  bgcolor: alpha(t.palette.common.white, 0.12),
                  '&:hover': { bgcolor: alpha(t.palette.common.white, 0.22) },
                })}
              >
                <ArrowBackIcon />
              </IconButton>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                  {c.title}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
                  <Chip label={status.label} color={status.color} />
                  {[CHALLENGE_TYPES[c.challengeType], DIFFICULTY_LEVELS[c.difficultyLevel]].map(
                    (label) => (
                      <Chip
                        key={label}
                        label={label}
                        sx={(t) => ({
                          bgcolor: alpha(t.palette.common.white, 0.2),
                          color: 'inherit',
                        })}
                      />
                    ),
                  )}
                  {c.featured && (
                    <Chip
                      icon={<StarIcon />}
                      label="Featured"
                      sx={{ bgcolor: 'brand.leaf', color: 'brand.forest' }}
                    />
                  )}
                </Stack>
              </Box>
            </Stack>

            <Stack direction="row" spacing={4} sx={{ flexWrap: 'wrap', rowGap: 1 }}>
              <Fact icon={<FlagIcon />} text={`Goal: ${formatScore(c.targetValue, c.unit)}`} />
              <Fact
                icon={<GroupIcon />}
                text={
                  c.maxParticipants !== null
                    ? `${c.participantCount} / ${formatCount(c.maxParticipants, 'participant')}`
                    : formatCount(c.participantCount, 'participant')
                }
              />
              <Fact icon={<ScheduleIcon />} text={timeLabel(c)} />
            </Stack>

            {c.progress && <ChallengeProgressPanel challenge={c} progress={c.progress} />}
            <ChallengeActions challenge={c} />
          </Stack>
        </CardContent>
      </Card>
    </Reveal>
  );
}

function Fact({ icon, text }: { icon: ReactNode; text: string }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
      {icon}
      <Typography sx={{ fontWeight: 500 }}>{text}</Typography>
    </Stack>
  );
}
