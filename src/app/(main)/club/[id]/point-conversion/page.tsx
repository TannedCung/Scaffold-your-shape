import MainLayout from '@/components/layout/MainLayout';
import PointConversionSettings from '../PointConversionSettings.client';

export default async function ClubPointConversionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <MainLayout>
      <PointConversionSettings clubId={id} />
    </MainLayout>
  );
}
