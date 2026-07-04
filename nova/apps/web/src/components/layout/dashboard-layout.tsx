'use client';

import { useState } from 'react';
import { Sidebar } from './sidebar';
import { TopBar } from './topbar';

interface DashboardLayoutProps {
  main: React.ReactNode;
  right?: React.ReactNode;
}

export function DashboardLayout({ main, right }: DashboardLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <TopBar
        onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        onToggleRightPanel={() => setRightPanelOpen(!rightPanelOpen)}
      />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar collapsed={sidebarCollapsed} />
        <main className="flex-1 overflow-hidden">{main}</main>
        {right && rightPanelOpen && (
          <aside className="w-80 border-l border-purple-500/10 glass-panel overflow-hidden flex flex-col rounded-none">
            {right}
          </aside>
        )}
      </div>
    </div>
  );
}
