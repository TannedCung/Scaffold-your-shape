'use client';

import { LineChart } from '@mui/x-charts/LineChart';
import { useTheme } from '@mui/material/styles';
import { BarChart as BarChartIcon } from '@mui/icons-material';
import { formatDate } from '@/ui/format';
import { STATS_WINDOWS, type MonthlyPoint } from '@/features/stats/model';
import { ChartCard, chartSx } from '@/features/stats/components/charts/ChartCard';

const monthLabel = (month: string) =>
  formatDate(`${month}-01T00:00:00Z`, { month: 'short', year: '2-digit', timeZone: 'UTC' });

export function MonthlyActivityChart({ data }: { data: MonthlyPoint[] }) {
  const theme = useTheme();
  return (
    <ChartCard
      icon={<BarChartIcon />}
      title="Monthly Activity Trend"
      subtitle={`Activity count and distance over the last ${STATS_WINDOWS.monthlyMonths} months`}
      isEmpty={data.every((m) => m.count === 0)}
    >
      <LineChart
        xAxis={[{ data: data.map((m) => monthLabel(m.month)), scaleType: 'point' }]}
        yAxis={[
          { id: 'count', label: 'Activities', min: 0 },
          {
            id: 'distance',
            label: 'Distance (km)',
            position: 'right',
            min: 0,
            valueFormatter: (v: number) => `${v} km`,
          },
        ]}
        series={[
          {
            data: data.map((m) => m.count),
            label: 'Activities',
            color: theme.palette.primary.main,
            yAxisId: 'count',
          },
          {
            data: data.map((m) => m.distanceKm),
            label: 'Distance (km)',
            color: theme.palette.secondary.main,
            yAxisId: 'distance',
          },
        ]}
        grid={{ horizontal: true }}
        sx={chartSx(theme)}
      />
    </ChartCard>
  );
}
