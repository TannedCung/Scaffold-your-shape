'use client';

import { PointRatesView } from '@/features/points/components/PointRatesView';

/** Club point-rate settings; managers edit, other members see the rates read-only. */
export function ClubPointRatesView({ clubId }: { clubId: string }) {
  return <PointRatesView scope="club" id={clubId} />;
}
