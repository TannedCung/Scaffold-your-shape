'use client';

import { Box, Card, CardContent, Chip, Divider, Stack, Typography } from '@mui/material';
import { FitnessCenterOutlined as EquipmentIcon } from '@mui/icons-material';
import type { Exercise } from '../model';
import { humanize, muscleLabel } from '../muscles';
import { MuscleDiagram3D } from './MuscleDiagram3D';

const chipRowSx = { display: 'flex', flexWrap: 'wrap', gap: 0.75 };

export function ExerciseSidebar({ exercise }: { exercise: Exercise }) {
  const { muscleGroups: muscles, equipmentRequired: equipment } = exercise;
  if (muscles.length === 0 && equipment.length === 0) return null;

  return (
    <Card sx={{ borderRadius: '8px', boxShadow: 1, width: '100%', height: 'fit-content' }}>
      <CardContent sx={{ p: 3 }}>
        <Stack spacing={3} divider={<Divider flexItem />}>
          {muscles.length > 0 && (
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 600, color: 'text.primary', mb: 2 }}>
                Target Muscles
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                <MuscleDiagram3D muscles={muscles} />
              </Box>
              <Box sx={chipRowSx}>
                {muscles.map((muscle) => (
                  <Chip
                    key={muscle}
                    label={muscleLabel(muscle)}
                    size="small"
                    sx={{
                      backgroundColor: 'brand.tint',
                      color: 'primary.main',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      border: '1px solid',
                      borderColor: 'divider',
                      height: '24px',
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}
          {equipment.length > 0 && (
            <Box>
              <Stack direction="row" spacing={0.75} sx={{ alignItems: 'center', mb: 2 }}>
                <EquipmentIcon sx={{ fontSize: 20, color: 'primary.main' }} />
                <Typography variant="h6" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  Equipment
                </Typography>
              </Stack>
              <Box sx={chipRowSx}>
                {equipment.map((item) => (
                  <Chip
                    key={item}
                    label={humanize(item)}
                    size="small"
                    variant="outlined"
                    sx={{
                      borderColor: 'primary.main',
                      color: 'primary.main',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      height: '24px',
                    }}
                  />
                ))}
              </Box>
            </Box>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
}
