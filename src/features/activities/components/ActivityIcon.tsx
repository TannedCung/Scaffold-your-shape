import DirectionsBikeOutlined from '@mui/icons-material/DirectionsBikeOutlined';
import DirectionsRunOutlined from '@mui/icons-material/DirectionsRunOutlined';
import DirectionsWalkOutlined from '@mui/icons-material/DirectionsWalkOutlined';
import DownhillSkiingOutlined from '@mui/icons-material/DownhillSkiingOutlined';
import FitnessCenterOutlined from '@mui/icons-material/FitnessCenterOutlined';
import HikingOutlined from '@mui/icons-material/HikingOutlined';
import KayakingOutlined from '@mui/icons-material/KayakingOutlined';
import PoolOutlined from '@mui/icons-material/PoolOutlined';
import SelfImprovementOutlined from '@mui/icons-material/SelfImprovementOutlined';
import SportsOutlined from '@mui/icons-material/SportsOutlined';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import {
  activityTypeDef,
  type ActivityIconName,
  type ActivityType,
} from '@/features/activities/vocabulary';

const ICONS: Record<ActivityIconName, typeof SportsOutlined> = {
  run: DirectionsRunOutlined,
  walk: DirectionsWalkOutlined,
  cycle: DirectionsBikeOutlined,
  hike: HikingOutlined,
  swim: PoolOutlined,
  workout: FitnessCenterOutlined,
  yoga: SelfImprovementOutlined,
  snow: DownhillSkiingOutlined,
  water: KayakingOutlined,
  other: SportsOutlined,
};

const IMAGES: Record<ActivityIconName, string> = {
  run: '/images/running.jpg',
  walk: '/images/walking.jpg',
  cycle: '/images/cycling.jpg',
  hike: '/images/running.jpg',
  swim: '/images/swimming.jpg',
  workout: '/images/fitness.jpg',
  yoga: '/images/yoga-club.jpg',
  snow: '/images/fitness.jpg',
  water: '/images/swimming.jpg',
  other: '/images/fitness.jpg',
};

/** The icon for an activity type, from the vocabulary's icon name. */
export function ActivityIcon({ type, ...props }: { type: ActivityType } & SvgIconProps) {
  const Icon = ICONS[activityTypeDef(type).icon];
  return <Icon {...props} />;
}

/** A background photo for an activity type. */
export function activityImage(type: ActivityType): string {
  return IMAGES[activityTypeDef(type).icon];
}
