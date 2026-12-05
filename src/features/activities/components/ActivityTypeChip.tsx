import { Chip } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { activityTypeDef } from '@/features/activities/vocabulary';
import { ActivityIcon } from '@/features/activities/components/ActivityIcon';

export function ActivityTypeChip({ type }: { type: string }) {
  const { label, color } = activityTypeDef(type);
  return (
    <Chip
      size="small"
      label={label}
      icon={<ActivityIcon type={type} sx={{ '&&': { color } }} />}
      sx={{ bgcolor: alpha(color, 0.12), color, fontWeight: 600 }}
    />
  );
}
