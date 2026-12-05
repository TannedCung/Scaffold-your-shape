'use client';

import { useDeferredValue, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Fab,
  Grid,
  InputAdornment,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Search as SearchIcon, Sort as SortIcon } from '@mui/icons-material';
import { DataState } from '@/ui/DataState';
import {
  ACTIVITY_TYPES,
  ACTIVITY_TYPE_LIST,
  ANY_ACTIVITY_TYPE,
  parseActivityType,
  type ActivityType,
} from '@/features/activities/vocabulary';
import { useActivityFeed } from '@/features/activities/hooks';
import { ActivityList } from '@/features/activities/components/ActivityList';
import { CreateActivityDialog } from '@/features/activities/components/ActivityFormDialog';

/** "My Activities": search, type filter, sort, paged list and the add-activity dialog. */
export function ActivitiesView() {
  const [search, setSearch] = useState('');
  const [type, setType] = useState<ActivityType | null>(null);
  const [order, setOrder] = useState<'newest' | 'oldest'>('newest');
  const [creating, setCreating] = useState(false);
  const q = useDeferredValue(search.trim());
  const feed = useActivityFeed({ q: q || undefined, type, order });
  const pages = {
    ...feed,
    data: feed.data?.pages.flatMap((p) => p.items),
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          My Activities
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreating(true)}>
          Add Activity
        </Button>
      </Box>

      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} sx={{ alignItems: 'center' }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search name, notes or type..."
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
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                label="Activity Type"
                value={type ?? ANY_ACTIVITY_TYPE}
                onChange={(e) => setType(parseActivityType(e.target.value))}
              >
                <MenuItem value={ANY_ACTIVITY_TYPE}>All Types</MenuItem>
                {ACTIVITY_TYPE_LIST.map((t) => (
                  <MenuItem key={t} value={t}>
                    {ACTIVITY_TYPES[t].label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                value={order}
                onChange={(e) => setOrder(e.target.value as 'newest' | 'oldest')}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SortIcon />
                      </InputAdornment>
                    ),
                  },
                }}
              >
                <MenuItem value="newest">Newest First</MenuItem>
                <MenuItem value="oldest">Oldest First</MenuItem>
              </TextField>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <DataState query={pages}>
        {(activities) => (
          <>
            <ActivityList activities={activities} showSocial />
            {feed.hasNextPage && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                <Button
                  variant="outlined"
                  onClick={() => feed.fetchNextPage()}
                  disabled={feed.isFetchingNextPage}
                >
                  {feed.isFetchingNextPage ? 'Loading...' : 'Load more'}
                </Button>
              </Box>
            )}
          </>
        )}
      </DataState>

      <CreateActivityDialog open={creating} onClose={() => setCreating(false)} />

      <Fab
        color="primary"
        aria-label="add activity"
        onClick={() => setCreating(true)}
        sx={{ position: 'fixed', bottom: 20, right: 20, display: { sm: 'none' } }}
      >
        <AddIcon />
      </Fab>
    </Container>
  );
}
