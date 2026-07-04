'use client';

import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Sidebar } from './sidebar';
import { TopBar } from './topbar';
import { AgentProvider } from '@/components/agent/agent-context';

export function LayoutShell({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);

  return (
    <AgentProvider>
      <div className="flex h-screen flex-col overflow-hidden">
        <TopBar
          onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
          onToggleRightPanel={() => setRightPanelOpen(!rightPanelOpen)}
        />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar collapsed={sidebarCollapsed} />
          <motion.main
            className="flex-1 overflow-hidden"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
          >
            {children}
          </motion.main>
        </div>
      </div>
    </AgentProvider>
  );
}
