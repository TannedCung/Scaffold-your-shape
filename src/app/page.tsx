import type { Metadata } from 'next';
import { LandingPage } from '@/features/landing/components/LandingPage';

export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function Home() {
  return <LandingPage />;
}
