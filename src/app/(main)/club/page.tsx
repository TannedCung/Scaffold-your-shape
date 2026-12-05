import type { Metadata } from 'next';
import { ClubsView } from '@/features/clubs/components/ClubsView';

export const metadata: Metadata = { title: 'Clubs' };

export default function ClubsPage() {
  return <ClubsView />;
}
