import type { Metadata } from 'next';
import { ClubPointRatesView } from '@/features/clubs/components/ClubPointRatesView';

export const metadata: Metadata = { title: 'Club Point Rates' };

export default async function ClubPointRatesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClubPointRatesView clubId={id} />;
}
