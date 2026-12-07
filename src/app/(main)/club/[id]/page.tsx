import { ClubDetailView } from '@/features/clubs/components/ClubDetailView';

export default async function ClubPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClubDetailView clubId={id} />;
}
