'use client';

import { BarChart } from '@mui/x-charts/BarChart';
import { useTheme } from '@mui/material/styles';
import { CalendarToday as CalendarIcon } from '@mui/icons-material';
import { formatNumber } from '@/ui/format';
import type { WeekdayPoint } from '@/features/stats/model';
import { ChartCard, ChartSummary, chartSx } from '@/features/stats/components/charts/ChartCard';

export function WeeklyActivityChart({ data }: { data: WeekdayPoint[] }) {
  const theme = useTheme();
  const total = data.reduce((sum, d) => sum + d.count, 0);
  const peak = data.reduce((best, d) => (d.count > best.count ? d : best), data[0]);
  return (
    <ChartCard
      icon={<CalendarIcon />}
      title="Weekly Activity Pattern"
      subtitle="Which days of the week you're most active (all time, UTC)"
      isEmpty={total === 0}
      footer={
        <ChartSummary
          items={[
            { label: 'TOTAL', value: formatNumber(total) },
            { label: 'AVG/DAY', value: formatNumber(total / data.length, 1) },
            { label: 'PEAK DAY', value: peak?.day ?? '—' },
          ]}
        />
      }
    >
      <BarChart
        xAxis={[{ data: data.map((d) => d.day.slice(0, 3)), scaleType: 'band' }]}
        yAxis={[{ label: 'Activities', min: 0 }]}
        series={[
          {
            data: data.map((d) => d.count),
            label: 'Activities',
            color: theme.palette.primary.main,
          },
        ]}
        grid={{ horizontal: true }}
        sx={chartSx(theme)}
      />
    </ChartCard>
  );
}
