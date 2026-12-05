import { Chip, type ChipProps } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { activityTypeDef } from '@/features/activities/vocabulary';
import { ActivityIcon } from '@/features/activities/components/ActivityIcon';

/** A chip with the activity type's icon, label and colour. */
export function ActivityTypeChip({
  type,
  size = 'small',
  sx,
}: {
  type: string;
  size?: ChipProps['size'];
  sx?: ChipProps['sx'];
}) {
  const { label, color } = activityTypeDef(type);
  return (
    <Chip
      size={size}
      label={label}
      icon={<ActivityIcon type={type} sx={{ '&&': { color } }} />}
      sx={[
        { bgcolor: alpha(color, 0.12), color, fontWeight: 600 },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    />
  );
}
