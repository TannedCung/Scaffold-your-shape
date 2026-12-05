'use client';

import { useDeferredValue, useState } from 'react';
import {
  Box,
  Button,
  Container,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Search as SearchIcon } from '@mui/icons-material';
import { DataState } from '@/ui/DataState';
import { Reveal } from '@/ui/motion';
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LIST,
  ANY_ACTIVITY_TYPE,
  type ActivityType,
} from '@/features/activities/vocabulary';
import { CHALLENGE_SCOPES, type ChallengeScope } from '@/features/challenges/model';
import { useChallenges } from '@/features/challenges/hooks';
import { ChallengeCard } from '@/features/challenges/components/ChallengeCard';
import { CreateChallengeDialog } from '@/features/challenges/components/ChallengeFormDialog';

const EMPTY: Record<ChallengeScope, string> = {
  discover: 'No open challenges match. Create one!',
  mine: 'You have not joined any challenges yet.',
  completed: 'No completed challenges yet. Keep going!',
};

/** The challenges page: scope tabs, search, activity-type filter and the create dialog. */
export function ChallengesView() {
  const [scope, setScope] = useState<ChallengeScope>('discover');
  const [search, setSearch] = useState('');
  const [type, setType] = useState<ActivityType | typeof ANY_ACTIVITY_TYPE>(ANY_ACTIVITY_TYPE);
  const [creating, setCreating] = useState(false);
  const q = useDeferredValue(search.trim());
  const challenges = useChallenges({ scope, q: q || undefined, type });

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Reveal sx={{ mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Challenges
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreating(true)}>
            Create Challenge
          </Button>
        </Box>
        <Typography sx={{ color: 'text.secondary' }}>
          Join challenges to compete with others and track your progress.
        </Typography>
      </Reveal>

      <Tabs
        value={scope}
        onChange={(_, value: ChallengeScope) => setScope(value)}
        sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
      >
        {Object.entries(CHALLENGE_SCOPES).map(([value, label]) => (
          <Tab key={value} value={value} label={label} />
        ))}
      </Tabs>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 4 }}>
        <TextField
          fullWidth
          placeholder="Search challenges..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
        />
        <TextField
          select
          label="Activity type"
          value={type}
          onChange={(e) => setType(e.target.value as ActivityType | typeof ANY_ACTIVITY_TYPE)}
          sx={{ minWidth: { md: 220 } }}
        >
          <MenuItem value={ANY_ACTIVITY_TYPE}>All activities</MenuItem>
          {ACTIVITY_TYPE_LIST.map((t) => (
            <MenuItem key={t} value={t}>
              {ACTIVITY_TYPES[t].label}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      <DataState
        query={challenges}
        isEmpty={(items) => items.length === 0}
        empty={
          <Typography sx={{ color: 'text.secondary', textAlign: 'center', py: 6 }}>
            {EMPTY[scope]}
          </Typography>
        }
      >
        {(items) => (
          <Grid container spacing={3}>
            {items.map((challenge) => (
              <Grid key={challenge.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <ChallengeCard challenge={challenge} />
              </Grid>
            ))}
          </Grid>
        )}
      </DataState>

      <CreateChallengeDialog open={creating} onClose={() => setCreating(false)} />
    </Container>
  );
}
