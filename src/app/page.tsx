'use client';

import dynamic from 'next/dynamic';

const Dashboard = dynamic(() => import('@/components/dashboard/Dashboard'), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center">
      <div className="text-text-secondary">Loading dashboard...</div>
    </div>
  ),
});

const SettingsPanel = dynamic(() => import('@/components/settings/SettingsPanel'), { ssr: false });
const GlobalSearch = dynamic(() => import('@/components/search/GlobalSearch'), { ssr: false });
const HelpOverlay = dynamic(() => import('@/components/HelpOverlay'), { ssr: false });

export default function Home() {
  return (
    <main className="min-h-screen bg-surface">
      <Dashboard />
      <SettingsPanel />
      <GlobalSearch />
      <HelpOverlay />
    </main>
  );
}
