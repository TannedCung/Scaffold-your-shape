import type { Metadata } from 'next';
import { PointRatesView } from '@/features/points/components/PointRatesView';

export const metadata: Metadata = { title: 'Club Point Rates' };

export default async function ClubPointRatesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PointRatesView scope="club" id={id} />;
}
