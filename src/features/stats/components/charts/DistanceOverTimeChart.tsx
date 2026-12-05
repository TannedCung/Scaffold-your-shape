'use client';

import { LineChart } from '@mui/x-charts/LineChart';
import { useTheme } from '@mui/material/styles';
import { TrendingUp as TrendingUpIcon } from '@mui/icons-material';
import { formatDate, formatNumber } from '@/ui/format';
import { STATS_WINDOWS, type DailyDistancePoint } from '@/features/stats/model';
import { ChartCard, ChartSummary, chartSx } from '@/features/stats/components/charts/ChartCard';

const dayLabel = (date: string) =>
  formatDate(`${date}T00:00:00Z`, { month: 'short', day: 'numeric', timeZone: 'UTC' });

export function DistanceOverTimeChart({ data }: { data: DailyDistancePoint[] }) {
  const theme = useTheme();
  const total = data.at(-1)?.cumulativeKm ?? 0;
  const peak = Math.max(0, ...data.map((d) => d.distanceKm));
  return (
    <ChartCard
      icon={<TrendingUpIcon />}
      title="Distance Over Time"
      subtitle={`Daily and cumulative distance over the last ${STATS_WINDOWS.dailyDistanceDays} days`}
      isEmpty={total === 0}
      footer={
        <ChartSummary
          items={[
            { label: 'TOTAL KM', value: formatNumber(total, 1) },
            { label: 'AVG/DAY', value: formatNumber(total / data.length, 1) },
            { label: 'PEAK DAY', value: formatNumber(peak, 1) },
          ]}
        />
      }
    >
      <LineChart
        xAxis={[{ data: data.map((d) => dayLabel(d.date)), scaleType: 'point' }]}
        yAxis={[
          { id: 'daily', label: 'Daily (km)', min: 0 },
          { id: 'cumulative', label: 'Cumulative (km)', position: 'right', min: 0 },
        ]}
        series={[
          {
            data: data.map((d) => d.distanceKm),
            label: 'Daily (km)',
            color: theme.palette.primary.main,
            yAxisId: 'daily',
            area: true,
            showMark: false,
          },
          {
            data: data.map((d) => d.cumulativeKm),
            label: 'Cumulative (km)',
            color: theme.palette.secondary.main,
            yAxisId: 'cumulative',
            showMark: false,
          },
        ]}
        grid={{ horizontal: true }}
        sx={{ ...chartSx(theme), '& .MuiAreaElement-root': { fillOpacity: 0.3 } }}
      />
    </ChartCard>
  );
}
