// Club Detail Page
import ClubDetailPage from '@/components/club/ClubDetailPage';
import React from 'react';

export default async function ClubDetailPageRoute({ params }: { params: Promise<{ id: string }> }) {
  const clubId = (await params).id;

  return (
    <>
      <ClubDetailPage clubId={clubId} />
    </>
  );
}
