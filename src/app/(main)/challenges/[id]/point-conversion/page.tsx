import MainLayout from '@/components/layout/MainLayout';
import PointConversionSettings from '../PointConversionSettings.client';

export default async function ChallengePointConversionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <MainLayout>
      <PointConversionSettings challengeId={id} />
    </MainLayout>
  );
}
