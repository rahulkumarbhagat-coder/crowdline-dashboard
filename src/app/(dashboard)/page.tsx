import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Dashboard } from '@/components/features/dashboard/Dashboard';

export const metadata: Metadata = { title: 'Live console' };

export default function DashboardPage() {
  return (
    <Suspense>
      <Dashboard />
    </Suspense>
  );
}
