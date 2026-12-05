'use client';

import type { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {
  Avatar,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Divider,
  IconButton,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { CalendarToday as CalendarIcon, MoreVert as MoreIcon } from '@mui/icons-material';
import { activityTypeDef } from '@/features/activities/vocabulary';
import type { Activity } from '@/features/activities/model';
import { ActivityIcon } from '@/features/activities/components/ActivityIcon';
import { ActivityTypeChip } from '@/features/activities/components/ActivityTypeChip';
import { formatDateTime, formatNumber } from '@/ui/format';
import { unitLabel } from '@/lib/units';

/** One row of an activity list; opens the detail page on click. */
export function ActivityListItem({
  activity,
  showAuthor,
  onMenu,
  footer,
}: {
  activity: Activity;
  showAuthor: boolean;
  onMenu?: (anchor: HTMLElement) => void;
  footer?: ReactNode;
}) {
  const router = useRouter();
  const { color } = activityTypeDef(activity.type);

  return (
    <Card sx={{ borderRadius: 2, overflow: 'hidden' }}>
      <CardActionArea component="div" onClick={() => router.push(`/activities/${activity.id}`)}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
              <Avatar sx={{ bgcolor: alpha(color, 0.12), color }}>
                <ActivityIcon type={activity.type} />
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h6" sx={{ mb: 0.5 }} noWrap>
                  {activity.name}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                  <ActivityTypeChip type={activity.type} />
                  {showAuthor && (
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {activity.author.name}
                    </Typography>
                  )}
                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.secondary',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 0.5,
                    }}
                  >
                    <CalendarIcon fontSize="small" />
                    {formatDateTime(activity.date)}
                  </Typography>
                </Box>
              </Box>
            </Box>
            {onMenu && (
              <IconButton
                aria-label="activity options"
                onClick={(e) => {
                  e.stopPropagation();
                  onMenu(e.currentTarget);
                }}
              >
                <MoreIcon />
              </IconButton>
            )}
          </Box>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h5" sx={{ fontWeight: 700, color }}>
            {formatNumber(activity.value)}{' '}
            <Typography component="span" variant="body2" sx={{ color: 'text.secondary' }}>
              {unitLabel(activity.unit)}
            </Typography>
          </Typography>
        </CardContent>
      </CardActionArea>
      {footer && <CardContent sx={{ pt: 0 }}>{footer}</CardContent>}
    </Card>
  );
}
