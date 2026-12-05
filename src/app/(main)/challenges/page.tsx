'use client';

import React, { useMemo, useState } from 'react';
import { useChallengesWithParticipations } from '@/hooks/useChallengesWithParticipations';
import {
  Container,
  Typography,
  Box,
  TextField,
  InputAdornment,
  Button,
  Tab,
  Tabs,
  Divider,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  CircularProgress,
  Alert,
  Card,
  CardContent,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  EmojiEventsOutlined as TrophyIcon,
} from '@mui/icons-material';
import MainLayout from '@/components/layout/MainLayout';
import ChallengeCard from '@/components/challenges/ChallengeCard';
import CreateChallengeForm from '@/components/challenges/CreateChallengeForm';

export default function ChallengesPage() {
  const [createOpen, setCreateOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activityFilter, setActivityFilter] = useState('all');
  const { challenges, loading, error, refreshParticipations } = useChallengesWithParticipations();

  const filteredChallenges = useMemo(() => {
    return challenges.filter((c) => {
      if (activeTab === 1 && !c.isParticipant) return false;
      if (activeTab === 2 && !(c.userParticipation?.completed || c.status === 'completed')) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (
          !c.title.toLowerCase().includes(q) &&
          !(c.description || '').toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      if (activityFilter !== 'all') {
        const t = (c.activityType || '').toLowerCase();
        if (!t.startsWith(activityFilter)) return false;
      }
      return true;
    });
  }, [challenges, activeTab, searchQuery, activityFilter]);

  const upcomingChallenges = useMemo(
    () =>
      filteredChallenges.filter((c) => c.startDate && new Date(c.startDate).getTime() > Date.now()),
    [filteredChallenges],
  );

  return (
    <MainLayout>
      <Container maxWidth="lg">
        <Box sx={{ mb: 4 }}>
          <Box
            sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}
          >
            <Typography variant="h2" component="h1">
              Challenges
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateOpen(true)}>
              Create Challenge
            </Button>
          </Box>
          <Typography variant="body1" color="text.secondary">
            Join challenges to compete with others and track your progress.
          </Typography>
        </Box>

        {/* Tabs */}
        <Box sx={{ mb: 4 }}>
          <Tabs value={activeTab} onChange={(_, v) => setActiveTab(v)}>
            <Tab label="Discover" />
            <Tab label="My Challenges" />
            <Tab label="Completed" />
          </Tabs>
          <Divider />
        </Box>

        {/* Search and Filter */}
        <Box sx={{ mb: 4, display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ width: { xs: '100%', md: 'auto' }, flexGrow: 1 }}>
            <TextField
              fullWidth
              placeholder="Search challenges..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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
          </Box>
          <Box sx={{ minWidth: { xs: '100%', md: 220 } }}>
            <FormControl fullWidth>
              <InputLabel id="activity-type-label">Activity Type</InputLabel>
              <Select
                labelId="activity-type-label"
                label="Activity Type"
                value={activityFilter}
                onChange={(e) => setActivityFilter(e.target.value)}
              >
                <MenuItem value="all">All Activities</MenuItem>
                <MenuItem value="run">Running</MenuItem>
                <MenuItem value="swim">Swimming</MenuItem>
                <MenuItem value="cycl">Cycling</MenuItem>
                <MenuItem value="walk">Walking</MenuItem>
                <MenuItem value="workout">Workouts</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>

        <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle sx={{ bgcolor: 'brand.forest', color: 'common.white' }}>
            Create Challenge
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <CreateChallengeForm
              onSuccess={() => {
                setCreateOpen(false);
                refreshParticipations();
              }}
            />
          </DialogContent>
        </Dialog>

        {loading ? (
          <Box sx={{ py: 8, textAlign: 'center' }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Alert severity="error" sx={{ mb: 4 }}>
            {error}
          </Alert>
        ) : filteredChallenges.length === 0 ? (
          <Card sx={{ bgcolor: 'brand.well', boxShadow: 'none', py: 6, textAlign: 'center' }}>
            <CardContent>
              <TrophyIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1.5 }} />
              <Typography variant="h5" sx={{ mb: 1 }}>
                No challenges found
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Create a new challenge or adjust your filters to discover active competitions.
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setCreateOpen(true)}
              >
                Create Challenge
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {upcomingChallenges.length > 0 && (
              <Box sx={{ mb: 5 }}>
                <Typography variant="h4" sx={{ mb: 2.5 }}>
                  Upcoming Challenges
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', mx: -1.5 }}>
                  {upcomingChallenges.map((challenge) => (
                    <Box
                      key={challenge.id}
                      sx={{ width: { xs: '100%', sm: '50%', md: '33.333%' }, p: 1.5 }}
                    >
                      <ChallengeCard
                        challenge={challenge}
                        isParticipant={challenge.isParticipant}
                        currentProgress={challenge.currentProgress || 0}
                      />
                    </Box>
                  ))}
                </Box>
              </Box>
            )}

            <Box sx={{ mb: 4 }}>
              <Typography variant="h4" sx={{ mb: 2.5 }}>
                {activeTab === 1
                  ? 'Joined Challenges'
                  : activeTab === 2
                    ? 'Completed Challenges'
                    : 'All Challenges'}
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', mx: -1.5 }}>
                {filteredChallenges.map((challenge) => (
                  <Box
                    key={challenge.id}
                    sx={{ width: { xs: '100%', sm: '50%', md: '33.333%' }, p: 1.5 }}
                  >
                    <ChallengeCard
                      challenge={challenge}
                      isParticipant={challenge.isParticipant}
                      currentProgress={challenge.currentProgress || 0}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          </>
        )}
      </Container>
    </MainLayout>
  );
}
