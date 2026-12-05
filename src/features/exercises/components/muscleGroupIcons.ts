import type { SvgIconComponent } from '@mui/icons-material';
import {
  AccessibilityOutlined,
  AirlineSeatReclineExtraOutlined,
  DirectionsRunOutlined,
  FavoriteBorderOutlined,
  FilterCenterFocusOutlined,
  OpenInFullOutlined,
  SportsMmaOutlined,
} from '@mui/icons-material';
import type { MuscleGroupId } from '../muscles';

export const MUSCLE_GROUP_ICONS: Record<MuscleGroupId, SvgIconComponent> = {
  chest: FavoriteBorderOutlined,
  back: AirlineSeatReclineExtraOutlined,
  shoulders: OpenInFullOutlined,
  arms: SportsMmaOutlined,
  core: FilterCenterFocusOutlined,
  legs: DirectionsRunOutlined,
  'full-body': AccessibilityOutlined,
};
