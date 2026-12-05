import { formatNumber, formatQuantity } from '@/ui/format';
import { POINTS_DECIMALS, POINTS_UNIT } from '@/features/points/scoring';

/** A score in `unit`: "120 pts" for points, otherwise the measured quantity ("5.2 km"). */
export function formatScore(value: number, unit: string): string {
  return unit === POINTS_UNIT
    ? `${formatNumber(value, POINTS_DECIMALS)} pts`
    : formatQuantity(value, unit);
}
