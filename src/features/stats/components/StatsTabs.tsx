'use client';

import { useState } from 'react';
import { Box, Card, CardContent, Divider, Tab, Tabs } from '@mui/material';
import type { ProfileStats } from '@/features/stats/model';
import { StatsOverview } from '@/features/stats/components/StatsOverview';
import { MonthlyActivityChart } from '@/features/stats/components/charts/MonthlyActivityChart';
import { ActivityTypeChart } from '@/features/stats/components/charts/ActivityTypeChart';
import { WeeklyActivityChart } from '@/features/stats/components/charts/WeeklyActivityChart';
import { DistanceOverTimeChart } from '@/features/stats/components/charts/DistanceOverTimeChart';

const TABS = [
  { label: 'Overview', render: (s: ProfileStats) => <StatsOverview stats={s} /> },
  {
    label: 'Monthly Trend',
    render: (s: ProfileStats) => <MonthlyActivityChart data={s.monthly} />,
  },
  { label: 'Activity Types', render: (s: ProfileStats) => <ActivityTypeChart data={s.byType} /> },
  { label: 'Weekly Pattern', render: (s: ProfileStats) => <WeeklyActivityChart data={s.weekly} /> },
  {
    label: 'Distance Progress',
    render: (s: ProfileStats) => <DistanceOverTimeChart data={s.dailyDistance} />,
  },
];

/** The profile's stats tab: overview tables and four charts. */
export function StatsTabs({ stats }: { stats: ProfileStats }) {
  const [tab, setTab] = useState(0);
  return (
    <Card>
      <Box sx={{ px: 3, pt: 2 }}>
        <Tabs
          value={tab}
          onChange={(_, value: number) => setTab(value)}
          variant="scrollable"
          allowScrollButtonsMobile
        >
          {TABS.map((t) => (
            <Tab key={t.label} label={t.label} />
          ))}
        </Tabs>
      </Box>
      <Divider />
      <CardContent sx={{ p: { xs: 2, md: 4 } }}>{TABS[tab].render(stats)}</CardContent>
    </Card>
  );
}
