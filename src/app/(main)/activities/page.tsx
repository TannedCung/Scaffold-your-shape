import type { Metadata } from 'next';
import { ActivitiesView } from '@/features/activities/components/ActivitiesView';

export const metadata: Metadata = { title: 'My Activities' };

export default function ActivitiesPage() {
  return <ActivitiesView />;
}
