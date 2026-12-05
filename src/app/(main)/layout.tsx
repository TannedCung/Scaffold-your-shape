import type { ReactNode } from 'react';
import { ProfileProvider } from '@/contexts/EnsureProfile';
import MainLayout from '@/components/layout/MainLayout';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <ProfileProvider>
      <MainLayout>{children}</MainLayout>
    </ProfileProvider>
  );
}
