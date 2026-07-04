'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { INTEGRATIONS, CATEGORIES, CATEGORY_COLORS } from '@/lib/integrations/data';
import type { Integration, IntegrationCategory } from '@/lib/integrations/types';
import { IntegrationCard } from '@/components/toolkits/integration-card';
import { IntegrationModal } from '@/components/toolkits/integration-modal';
import { EmptyState } from '@/components/toolkits/empty-state';

export default function ToolkitsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<IntegrationCategory>('All');
  const [integrations, setIntegrations] = useState(INTEGRATIONS);
  const [modalIntegration, setModalIntegration] = useState<Integration | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const connectedCount = integrations.filter((i) => i.status === 'connected').length;

  const filtered = useMemo(() => {
    return integrations.filter((i) => {
      const matchesSearch =
        !searchQuery ||
        i.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        i.capabilities.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCategory =
        activeCategory === 'All' ||
        (activeCategory === 'Connected' && i.status === 'connected') ||
        i.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [integrations, searchQuery, activeCategory]);

  const handleConnect = (integration: Integration) => {
    setModalIntegration(integration);
    setModalOpen(true);
  };

  const handleConfirmConnect = (id: string) => {
    setIntegrations((prev) =>
      prev.map((i) =>
        i.id === id
          ? {
              ...i,
              status: 'connected',
              lastSynced: Date.now(),
              usage: { totalRequests: 0, lastUsed: null, requestsToday: 0, errors: 0 },
              logs: [],
            }
          : i
      )
    );
  };

  const handleDisconnect = (id: string) => {
    setIntegrations((prev) =>
      prev.map((i) => (i.id === id ? { ...i, status: 'not_connected', lastSynced: null, usage: undefined, logs: undefined } : i))
    );
  };

  const showEmpty = connectedCount === 0 && !searchQuery && activeCategory === 'All';

  return (
    <div className="p-6 overflow-y-auto h-full">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start justify-between"
        >
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-2xl font-bold text-white tracking-wide" style={{ textShadow: '0 0 30px rgba(139,92,246,0.2)' }}>
                Toolkits
              </h1>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                style={{ background: 'rgba(139,92,246,0.1)', color: '#8B5CF6', border: '1px solid rgba(139,92,246,0.2)' }}
              >
                {integrations.length} available
              </motion.div>
            </div>
            <p className="text-xs text-purple-300/50">
              Connect external platforms that BEGUN can securely access to complete tasks autonomously.
            </p>
          </div>

          <div className="relative w-64">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-purple-300/30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search integrations..."
              className="w-full bg-transparent border border-purple-500/15 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white placeholder-purple-300/30 focus:outline-none focus:ring-1 focus:ring-purple-500/40 focus:border-purple-500/40 transition-all"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none"
        >
          {CATEGORIES.map((cat, i) => {
            const isActive = activeCategory === cat;
            const count =
              cat === 'All'
                ? integrations.length
                : cat === 'Connected'
                ? connectedCount
                : integrations.filter((i) => i.category === cat).length;

            return (
              <motion.button
                key={cat}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * i }}
                onClick={() => setActiveCategory(cat)}
                className="relative shrink-0 px-3.5 py-2 rounded-lg text-[11px] font-medium transition-all duration-200"
                style={{
                  color: isActive ? '#C4B5FD' : 'rgba(167,139,250,0.4)',
                  background: isActive ? 'rgba(139,92,246,0.1)' : 'transparent',
                }}
              >
                {isActive && (
                  <motion.div
                    layoutId="toolkit-category"
                    className="absolute inset-0 rounded-lg border border-purple-500/20"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  {cat}
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded"
                    style={{
                      background: isActive ? 'rgba(139,92,246,0.15)' : 'rgba(139,92,246,0.05)',
                      color: isActive ? '#8B5CF6' : 'rgba(167,139,250,0.3)',
                    }}
                  >
                    {count}
                  </span>
                </span>
              </motion.button>
            );
          })}
        </motion.div>

        {showEmpty ? (
          <EmptyState onConnectFirst={() => {}} />
        ) : (
          <>
            {connectedCount > 0 && activeCategory === 'All' && !searchQuery && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-xs text-purple-300/40"
              >
                <motion.span
                  className="w-1.5 h-1.5 rounded-full bg-green-400"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                {connectedCount} integration{connectedCount !== 1 ? 's' : ''} connected
              </motion.div>
            )}

            {filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <div className="text-3xl mb-3 opacity-30">🔍</div>
                <p className="text-sm text-purple-300/50">No integrations match your search</p>
                <button
                  onClick={() => { setSearchQuery(''); setActiveCategory('All'); }}
                  className="mt-3 text-xs text-purple-400/60 hover:text-purple-400 transition-colors"
                >
                  Clear filters
                </button>
              </motion.div>
            ) : (
              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
              >
                <AnimatePresence mode="popLayout">
                  {filtered.map((integration) => (
                    <IntegrationCard
                      key={integration.id}
                      integration={integration}
                      onConnect={handleConnect}
                      onManage={(i) => window.location.href = `/toolkits/${i.id}`}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </>
        )}
      </motion.div>

      <IntegrationModal
        integration={modalIntegration}
        open={modalOpen}
        onClose={() => { setModalOpen(false); setModalIntegration(null); }}
        onConnect={handleConfirmConnect}
      />
    </div>
  );
}
