'use client';

import { useState, type ReactNode } from 'react';
import {
  Box,
  Button,
  Container,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  InputAdornment,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import { Add as AddIcon, Search as SearchIcon } from '@mui/icons-material';
import { Reveal } from '@/ui/motion';
import type { ClubScope } from '@/features/clubs/model';
import { useClubs } from '@/features/clubs/hooks';
import { ClubGrid } from '@/features/clubs/components/ClubGrid';
import { CreateClubForm } from '@/features/clubs/components/CreateClubForm';

function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <Box sx={{ textAlign: 'center', py: 6 }}>
      <Typography variant="h6" gutterBottom sx={{ color: 'text.secondary' }}>
        {title}
      </Typography>
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {body}
      </Typography>
      {action}
    </Box>
  );
}

/** Clubs page: Discover (every club) and My Clubs tabs, search, and the create dialog. */
export function ClubsView() {
  const [scope, setScope] = useState<ClubScope>('all');
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);
  const all = useClubs('all');
  const mine = useClubs('mine');
  const searching = search.trim() !== '';

  return (
    <Container maxWidth="lg">
      <Reveal sx={{ mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
            Clubs
          </Typography>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreating(true)}>
            Create Club
          </Button>
        </Box>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          Join clubs to connect with like-minded fitness enthusiasts and share your journey.
        </Typography>
      </Reveal>

      <Dialog open={creating} onClose={() => setCreating(false)} maxWidth="xs" fullWidth>
        <DialogTitle
          sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', fontWeight: 600 }}
        >
          Create Club
        </DialogTitle>
        <DialogContent sx={{ p: 0 }}>
          <CreateClubForm onCreated={() => setCreating(false)} />
        </DialogContent>
      </Dialog>

      <Box sx={{ mb: 4 }}>
        <Tabs value={scope} onChange={(_, v: ClubScope) => setScope(v)}>
          <Tab value="all" label="Discover" />
          <Tab value="mine" label="My Clubs" />
        </Tabs>
        <Divider />
      </Box>

      <TextField
        fullWidth
        placeholder="Search clubs..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        sx={{ mb: 4 }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          },
        }}
      />

      {scope === 'all' ? (
        <ClubGrid
          query={all}
          search={search}
          empty={
            <EmptyState
              title="No clubs found"
              body={
                searching ? 'Try adjusting your search terms' : 'Be the first to create a club!'
              }
            />
          }
        />
      ) : (
        <ClubGrid
          query={mine}
          search={search}
          empty={
            <EmptyState
              title={searching ? 'No matching clubs found' : "You haven't joined any clubs yet"}
              body={
                searching
                  ? 'Try adjusting your search terms'
                  : 'Join clubs to connect with the community and share your fitness journey'
              }
              action={
                !searching && (
                  <Button variant="outlined" sx={{ mt: 2 }} onClick={() => setScope('all')}>
                    Discover Clubs
                  </Button>
                )
              }
            />
          }
        />
      )}
    </Container>
  );
}
