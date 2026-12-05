import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import DirectionsRunOutlinedIcon from '@mui/icons-material/DirectionsRunOutlined';
import DirectionsWalkOutlinedIcon from '@mui/icons-material/DirectionsWalkOutlined';
import PoolOutlinedIcon from '@mui/icons-material/PoolOutlined';
import PedalBikeOutlinedIcon from '@mui/icons-material/PedalBikeOutlined';
import HikingOutlinedIcon from '@mui/icons-material/HikingOutlined';
import SelfImprovementOutlinedIcon from '@mui/icons-material/SelfImprovementOutlined';
import SportsOutlinedIcon from '@mui/icons-material/SportsOutlined';
import { SvgIconProps } from '@mui/material/SvgIcon';
import { CATEGORY_COLORS } from '@/constants/colors';

function normalizeType(type: string): string {
  const t = (type || '').toLowerCase().trim();
  if (t === 'run' || t === 'running' || t === 'jogging' || t === 'trail_run') return 'run';
  if (t === 'walk' || t === 'walking') return 'walk';
  if (t === 'hike' || t === 'hiking') return 'hike';
  if (t === 'swim' || t === 'swimming') return 'swim';
  if (t === 'cycle' || t === 'cycling' || t === 'ride' || t === 'biking') return 'cycle';
  if (
    t === 'workout' ||
    t === 'strength' ||
    t === 'weight_training' ||
    t === 'pushup' ||
    t === 'pullup' ||
    t === 'situp'
  ) {
    return 'workout';
  }
  if (t === 'yoga' || t === 'flexibility' || t === 'stretching' || t === 'pilates') return 'yoga';
  return t;
}

export function getActivityIcon(type: string, props: SvgIconProps = {}) {
  switch (normalizeType(type)) {
    case 'run':
      return <DirectionsRunOutlinedIcon {...props} />;
    case 'walk':
      return <DirectionsWalkOutlinedIcon {...props} />;
    case 'swim':
      return <PoolOutlinedIcon {...props} />;
    case 'cycle':
      return <PedalBikeOutlinedIcon {...props} />;
    case 'hike':
      return <HikingOutlinedIcon {...props} />;
    case 'workout':
      return <FitnessCenterOutlinedIcon {...props} />;
    case 'yoga':
      return <SelfImprovementOutlinedIcon {...props} />;
    default:
      return <SportsOutlinedIcon {...props} />;
  }
}

export function getActivityColor(type: string): string {
  switch (normalizeType(type)) {
    case 'run':
      return CATEGORY_COLORS.run;
    case 'walk':
    case 'hike':
      return CATEGORY_COLORS.walk;
    case 'swim':
      return CATEGORY_COLORS.swim;
    case 'cycle':
      return CATEGORY_COLORS.ride;
    case 'workout':
      return CATEGORY_COLORS.strength;
    case 'yoga':
      return CATEGORY_COLORS.yoga;
    default:
      return CATEGORY_COLORS.other;
  }
}

export function getActivityHeroImage(type: string): string {
  switch (normalizeType(type)) {
    case 'run':
    case 'hike':
      return '/images/running.jpg';
    case 'walk':
      return '/images/walking.jpg';
    case 'swim':
      return '/images/swimming.jpg';
    case 'cycle':
      return '/images/cycling.jpg';
    case 'yoga':
      return '/images/yoga-club.jpg';
    case 'workout':
    default:
      return '/images/fitness.jpg';
  }
}

export function getExerciseFallbackImage(exercise: {
  slug?: string;
  type?: string;
  category?: string;
  imageUrl?: string | null;
}): string {
  if (exercise.imageUrl) return exercise.imageUrl;
  const slug = (exercise.slug || '').toLowerCase();
  const type = (exercise.type || '').toLowerCase();
  if (slug.includes('run') || slug.includes('treadmill')) return '/images/running.jpg';
  if (slug.includes('bike') || slug.includes('cycling')) return '/images/cycling.jpg';
  if (slug.includes('row')) return '/images/athlete-club.jpg';
  if (slug.includes('bench') || slug.includes('press')) return '/images/gym-club.jpg';
  if (slug.includes('deadlift')) return '/images/fitness.jpg';
  if (slug.includes('squat')) return '/images/workout-club.jpg';
  if (
    type === 'flexibility' ||
    slug.includes('stretch') ||
    slug.includes('pose') ||
    slug.includes('mobility') ||
    slug.includes('foam')
  ) {
    return '/images/yoga-club.jpg';
  }
  if (type === 'cardio') return '/images/running-club.jpg';
  return '/images/workout-club.jpg';
}
