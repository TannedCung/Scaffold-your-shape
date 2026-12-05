'use client';

import type { ReactNode } from 'react';
import {
  Box,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import {
  CheckCircleOutlined as CheckIcon,
  TipsAndUpdatesOutlined as TipIcon,
  WarningAmberOutlined as WarningIcon,
} from '@mui/icons-material';
import type { Exercise } from '../model';

const itemTextProps = {
  primary: { variant: 'body2', color: 'text.secondary', sx: { lineHeight: 1.5 } },
} as const;

function VideoEmbed({ videoId, title }: { videoId: string; title: string }) {
  return (
    <Box
      sx={{
        position: 'relative',
        paddingBottom: '56.25%',
        height: 0,
        overflow: 'hidden',
        borderRadius: '6px',
        bgcolor: 'common.black',
      }}
    >
      <iframe
        src={`https://www.youtube.com/embed/${videoId}`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
      />
    </Box>
  );
}

function Steps({ steps }: { steps: string[] }) {
  return (
    <List disablePadding>
      {steps.map((step, index) => (
        <ListItem key={index} sx={{ px: 0, py: 0.75, alignItems: 'flex-start' }}>
          <ListItemIcon sx={{ minWidth: 32, mt: 0.5 }}>
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: '50%',
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.75rem',
                fontWeight: 600,
              }}
            >
              {index + 1}
            </Box>
          </ListItemIcon>
          <ListItemText primary={step} slotProps={itemTextProps} />
        </ListItem>
      ))}
    </List>
  );
}

function Bullets({ items, icon }: { items: string[]; icon: ReactNode }) {
  return (
    <List disablePadding>
      {items.map((item, index) => (
        <ListItem key={index} sx={{ px: 0, py: 0.5, alignItems: 'flex-start' }}>
          <ListItemIcon sx={{ minWidth: 24, mt: 0.5 }}>{icon}</ListItemIcon>
          <ListItemText primary={item} slotProps={itemTextProps} />
        </ListItem>
      ))}
    </List>
  );
}

function Section({
  title,
  major,
  children,
}: {
  title: string;
  major?: boolean;
  children: ReactNode;
}) {
  return (
    <Box>
      <Typography
        variant={major ? 'h5' : 'h6'}
        sx={{ fontWeight: 600, color: 'text.primary', mb: major ? 2 : 1.5 }}
      >
        {title}
      </Typography>
      {children}
    </Box>
  );
}

/** Video, step-by-step instructions, tips, common mistakes and variations. */
export function ExerciseGuide({ exercise }: { exercise: Exercise }) {
  const iconSx = { fontSize: 16 };
  return (
    <Card sx={{ borderRadius: '8px', boxShadow: 1, width: '100%', height: 'fit-content' }}>
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={3} divider={<Divider flexItem />}>
          {exercise.youtubeVideoId && (
            <Section title="Video Tutorial" major>
              <VideoEmbed videoId={exercise.youtubeVideoId} title={`${exercise.name} Tutorial`} />
            </Section>
          )}
          <Section title="Instructions" major>
            <Steps steps={exercise.instructions} />
          </Section>
          {exercise.tips.length > 0 && (
            <Section title="Tips">
              <Bullets
                items={exercise.tips}
                icon={<TipIcon sx={{ ...iconSx, color: 'info.main' }} />}
              />
            </Section>
          )}
          {exercise.commonMistakes.length > 0 && (
            <Section title="Common Mistakes">
              <Bullets
                items={exercise.commonMistakes}
                icon={<WarningIcon sx={{ ...iconSx, color: 'warning.main' }} />}
              />
            </Section>
          )}
          {exercise.variations.length > 0 && (
            <Section title="Variations">
              <Bullets
                items={exercise.variations}
                icon={<CheckIcon sx={{ ...iconSx, color: 'primary.main' }} />}
              />
            </Section>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
