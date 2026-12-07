'use client';

import { PieChart } from '@mui/x-charts/PieChart';
import { useTheme } from '@mui/material/styles';
import { DonutLarge as DonutIcon } from '@mui/icons-material';
import { ACTIVITY_TYPES } from '@/features/activities/vocabulary';
import type { TypeShare } from '@/features/stats/model';
import { ChartCard } from '@/features/stats/components/charts/ChartCard';

export function ActivityTypeChart({ data }: { data: TypeShare[] }) {
  const theme = useTheme();
  return (
    <ChartCard
      icon={<DonutIcon />}
      title="Activity Type Distribution"
      subtitle="Breakdown of all your activities by type"
      isEmpty={data.length === 0}
    >
      <PieChart
        series={[
          {
            data: data.map((d) => ({
              id: d.type,
              value: d.count,
              label: ACTIVITY_TYPES[d.type].label,
              color: ACTIVITY_TYPES[d.type].color,
            })),
            innerRadius: 50,
            paddingAngle: 1,
            cornerRadius: 2,
            arcLabel: (item) => {
              const share = data.find((d) => d.type === item.id)?.percentage ?? 0;
              return share > 3 ? `${share}%` : '';
            },
            arcLabelMinAngle: 10,
            valueFormatter: (item) => `${item.value} activities`,
          },
        ]}
        sx={{
          '& .MuiPieArc-root': { stroke: theme.palette.background.paper, strokeWidth: 2 },
          '& .MuiPieArcLabel-root': { fill: theme.palette.common.white, fontWeight: 700 },
        }}
      />
    </ChartCard>
  );
}
