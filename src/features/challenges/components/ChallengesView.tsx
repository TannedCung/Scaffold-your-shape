'use client';

import { useDeferredValue, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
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
import {
  Add as AddIcon,
  EmojiEventsOutlined as TrophyIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { DataState } from '@/ui/DataState';
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LIST,
  ANY_ACTIVITY_TYPE,
  type ActivityType,
} from '@/features/activities/vocabulary';
import { CHALLENGE_SCOPES, type Challenge, type ChallengeScope } from '@/features/challenges/model';
import { useChallenges } from '@/features/challenges/hooks';
import { ChallengeCard } from '@/features/challenges/components/ChallengeCard';
import { CreateChallengeDialog } from '@/features/challenges/components/ChallengeFormDialog';

type ListTab = Exclude<ChallengeScope, 'upcoming'>;
const TABS: ListTab[] = ['discover', 'mine', 'completed'];
const LIST_TITLE: Record<ListTab, string> = {
  discover: 'All Challenges',
  mine: 'Joined Challenges',
  completed: 'Completed Challenges',
};

function ChallengeGrid({ challenges }: { challenges: Challenge[] }) {
  return (
    <Grid container spacing={3}>
      {challenges.map((challenge) => (
        <Grid key={challenge.id} size={{ xs: 12, sm: 6, md: 4 }}>
          <ChallengeCard challenge={challenge} />
        </Grid>
      ))}
    </Grid>
  );
}

function NoChallenges({ onCreate }: { onCreate: () => void }) {
  return (
    <Card sx={{ bgcolor: 'brand.well', boxShadow: 'none', py: 6, textAlign: 'center' }}>
      <CardContent>
        <TrophyIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1.5 }} />
        <Typography variant="h5" sx={{ mb: 1 }}>
          No challenges found
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Create a new challenge or adjust your filters to discover active competitions.
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={onCreate}>
          Create Challenge
        </Button>
      </CardContent>
    </Card>
  );
}

/** The challenges page: scope tabs, search, activity-type filter and the create dialog. */
export function ChallengesView() {
  const [scope, setScope] = useState<ListTab>('discover');
  const [search, setSearch] = useState('');
  const [type, setType] = useState<ActivityType | typeof ANY_ACTIVITY_TYPE>(ANY_ACTIVITY_TYPE);
  const [creating, setCreating] = useState(false);
  const q = useDeferredValue(search.trim());
  const challenges = useChallenges({ scope, q: q || undefined, type });

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <Typography variant="h2" component="h1">
            Challenges
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreating(true)}>
            Create Challenge
          </Button>
        </Box>
        <Typography sx={{ color: 'text.secondary' }}>
          Join challenges to compete with others and track your progress.
        </Typography>
      </Box>

      <Tabs
        value={scope}
        onChange={(_, value: ListTab) => setScope(value)}
        sx={{ mb: 4, borderBottom: 1, borderColor: 'divider' }}
      >
        {TABS.map((value) => (
          <Tab key={value} value={value} label={CHALLENGE_SCOPES[value]} />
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
        empty={<NoChallenges onCreate={() => setCreating(true)} />}
      >
        {(items) => {
          const upcoming = items.filter((c) => c.status === 'upcoming');
          return (
            <>
              {upcoming.length > 0 && (
                <Box sx={{ mb: 5 }}>
                  <Typography variant="h4" component="h2" sx={{ mb: 2.5 }}>
                    Upcoming Challenges
                  </Typography>
                  <ChallengeGrid challenges={upcoming} />
                </Box>
              )}
              <Typography variant="h4" component="h2" sx={{ mb: 2.5 }}>
                {LIST_TITLE[scope]}
              </Typography>
              <ChallengeGrid challenges={items} />
            </>
          );
        }}
      </DataState>

      <CreateChallengeDialog open={creating} onClose={() => setCreating(false)} />
    </Container>
  );
}
