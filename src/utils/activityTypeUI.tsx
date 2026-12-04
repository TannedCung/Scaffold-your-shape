import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import SportsScoreOutlinedIcon from '@mui/icons-material/SportsScoreOutlined';
import SelfImprovementOutlinedIcon from '@mui/icons-material/SelfImprovementOutlined';
import PoolOutlinedIcon from '@mui/icons-material/PoolOutlined';
import PedalBikeOutlinedIcon from '@mui/icons-material/PedalBikeOutlined';
import HikingOutlinedIcon from '@mui/icons-material/HikingOutlined';
import SportsGymnasticsOutlinedIcon from '@mui/icons-material/SportsGymnasticsOutlined';
import SportsOutlinedIcon from '@mui/icons-material/SportsOutlined';
import { SvgIconProps } from '@mui/material/SvgIcon';
import { CATEGORY_COLORS } from '@/constants/colors';

export function getActivityIcon(type: string, props: SvgIconProps = {}) {
  switch (type) {
    case 'run':
      return <SportsScoreOutlinedIcon {...props} />;
    case 'walk':
      return <SelfImprovementOutlinedIcon {...props} />;
    case 'swim':
      return <PoolOutlinedIcon {...props} />;
    case 'cycle':
      return <PedalBikeOutlinedIcon {...props} />;
    case 'hike':
      return <HikingOutlinedIcon {...props} />;
    case 'workout':
      return <FitnessCenterOutlinedIcon {...props} />;
    case 'yoga':
      return <SportsGymnasticsOutlinedIcon {...props} />;
    default:
      return <SportsOutlinedIcon {...props} />;
  }
}

export function getActivityColor(type: string): string {
  switch (type) {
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
