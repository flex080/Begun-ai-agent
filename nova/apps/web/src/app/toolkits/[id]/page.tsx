'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { INTEGRATIONS } from '@/lib/integrations/data';
import type { IntegrationLog } from '@/lib/integrations/types';

const MOCK_LOGS: IntegrationLog[] = [
  { id: '1', action: 'Connection established', status: 'success', timestamp: Date.now() - 3600000, details: 'OAuth handshake completed' },
  { id: '2', action: 'Token refreshed', status: 'success', timestamp: Date.now() - 7200000, details: 'Access token renewed automatically' },
  { id: '3', action: 'Health check', status: 'success', timestamp: Date.now() - 14400000, details: 'API responding normally' },
];

export default function IntegrationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'permissions' | 'usage' | 'logs'>('overview');

  const integration = INTEGRATIONS.find((i) => i.id === params.id);

  if (!integration) {
    return (
      <div className="p-6 flex flex-col items-center justify-center h-full">
        <p className="text-purple-300/50">Integration not found</p>
        <button onClick={() => router.push('/toolkits')} className="mt-3 text-xs text-purple-400/60 hover:text-purple-400">
          Back to Toolkits
        </button>
      </div>
    );
  }

  const status = 'connected';
  const logs = MOCK_LOGS;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'permissions', label: 'Permissions' },
    { id: 'usage', label: 'Usage' },
    { id: 'logs', label: 'Logs' },
  ] as const;

  return (
    <div className="p-6 overflow-y-auto h-full">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto space-y-6">
        <motion.button
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => router.push('/toolkits')}
          className="flex items-center gap-1.5 text-xs text-purple-300/40 hover:text-purple-300/70 transition-colors"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
          </svg>
          Back to Toolkits
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-purple-500/15 bg-[#080B1A]/80 overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/[0.02] rounded-full blur-3xl pointer-events-none" />

          <div className="relative p-6">
            <div className="flex items-start gap-5">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-bold shrink-0"
                style={{ background: `${integration.color}15`, color: integration.color, border: `1px solid ${integration.color}25` }}
              >
                {integration.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-xl font-bold text-white">{integration.name}</h1>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium"
                    style={{ background: 'rgba(34,197,94,0.12)', color: '#22C55E', border: '1px solid rgba(34,197,94,0.2)' }}
                  >
                    <motion.span
                      className="w-1.5 h-1.5 rounded-full bg-green-400"
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                    Connected
                  </motion.div>
                </div>
                <p className="text-sm text-purple-300/60">{integration.description}</p>
                <div className="flex items-center gap-3 mt-3">
                  <span className="text-[10px] text-purple-300/40">{integration.category}</span>
                  <span className="text-purple-300/20">·</span>
                  <span className="text-[10px] text-purple-300/40">{integration.auth.type.toUpperCase()}</span>
                  <span className="text-purple-300/20">·</span>
                  <span className="text-[10px] text-purple-300/40">{integration.actions.length} actions</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  className="px-4 py-2 rounded-xl text-xs font-medium transition-all"
                  style={{
                    background: 'rgba(139,92,246,0.1)',
                    color: '#8B5CF6',
                    border: '1px solid rgba(139,92,246,0.2)',
                  }}
                >
                  Reconnect
                </button>
                <button
                  className="px-4 py-2 rounded-xl text-xs font-medium transition-all"
                  style={{
                    background: 'rgba(239,68,68,0.1)',
                    color: '#EF4444',
                    border: '1px solid rgba(239,68,68,0.2)',
                  }}
                >
                  Disconnect
                </button>
              </div>
            </div>
          </div>

          <div className="border-t border-purple-500/10">
            <div className="flex px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="relative px-4 py-3 text-xs font-medium transition-colors"
                  style={{ color: activeTab === tab.id ? '#C4B5FD' : 'rgba(167,139,250,0.4)' }}
                >
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="detail-tab"
                      className="absolute bottom-0 left-0 right-0 h-[2px] bg-purple-500 rounded-full"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="rounded-2xl border border-purple-500/15 bg-[#080B1A]/80 p-5">
                <h3 className="text-xs font-semibold text-purple-300/80 uppercase tracking-wider mb-4">Connection Health</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Status', value: 'Active', color: '#22C55E' },
                    { label: 'Last Synced', value: '2 minutes ago', color: '#8B5CF6' },
                    { label: 'Response Time', value: '134ms', color: '#3B82F6' },
                    { label: 'Uptime', value: '99.97%', color: '#22C55E' },
                  ].map((stat) => (
                    <div key={stat.label} className="p-3 rounded-xl" style={{ background: 'rgba(139,92,246,0.04)' }}>
                      <p className="text-[10px] text-purple-300/40 mb-1">{stat.label}</p>
                      <p className="text-sm font-semibold" style={{ color: stat.color }}>{stat.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-purple-500/15 bg-[#080B1A]/80 p-5">
                <h3 className="text-xs font-semibold text-purple-300/80 uppercase tracking-wider mb-4">Capabilities</h3>
                <div className="flex flex-wrap gap-2">
                  {integration.capabilities.map((cap) => (
                    <span
                      key={cap}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium"
                      style={{ background: 'rgba(139,92,246,0.08)', color: 'rgba(167,139,250,0.7)', border: '1px solid rgba(139,92,246,0.1)' }}
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-purple-500/15 bg-[#080B1A]/80 p-5">
                <h3 className="text-xs font-semibold text-purple-300/80 uppercase tracking-wider mb-4">Available Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {integration.actions.map((action) => (
                    <div
                      key={action.id}
                      className="flex items-center gap-3 p-3 rounded-xl"
                      style={{ background: 'rgba(139,92,246,0.04)' }}
                    >
                      <div className="w-7 h-7 rounded-lg bg-purple-500/10 flex items-center justify-center">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#8B5CF6" strokeWidth="2">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-white/80">{action.name}</p>
                        <p className="text-[10px] text-purple-300/40">{action.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'permissions' && (
            <motion.div
              key="permissions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="rounded-2xl border border-purple-500/15 bg-[#080B1A]/80 p-5"
            >
              <h3 className="text-xs font-semibold text-purple-300/80 uppercase tracking-wider mb-4">Granted Permissions</h3>
              <div className="space-y-2">
                {integration.permissions.map((perm) => (
                  <div
                    key={perm.id}
                    className="flex items-center justify-between p-3 rounded-xl"
                    style={{ background: 'rgba(139,92,246,0.04)' }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-5 h-5 rounded-full bg-green-500/10 flex items-center justify-center">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-white/80">
                          {perm.name}
                          {perm.optional && <span className="text-purple-300/40 ml-1">(optional)</span>}
                        </p>
                        <p className="text-[10px] text-purple-300/40">{perm.description}</p>
                      </div>
                    </div>
                    <span className="text-[10px] text-green-400/60 font-medium">Granted</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'usage' && (
            <motion.div
              key="usage"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="rounded-2xl border border-purple-500/15 bg-[#080B1A]/80 p-5">
                <h3 className="text-xs font-semibold text-purple-300/80 uppercase tracking-wider mb-4">Usage Statistics</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: 'Total Requests', value: '1,247', change: '+12%' },
                    { label: 'Today', value: '38', change: '+5' },
                    { label: 'Errors', value: '3', change: '0.24%' },
                    { label: 'Avg Response', value: '142ms', change: '-8ms' },
                  ].map((stat) => (
                    <div key={stat.label} className="p-3 rounded-xl" style={{ background: 'rgba(139,92,246,0.04)' }}>
                      <p className="text-[10px] text-purple-300/40 mb-1">{stat.label}</p>
                      <p className="text-lg font-bold text-white/90">{stat.value}</p>
                      <p className="text-[10px] text-green-400/60 mt-0.5">{stat.change}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-purple-500/15 bg-[#080B1A]/80 p-5">
                <h3 className="text-xs font-semibold text-purple-300/80 uppercase tracking-wider mb-4">Token & Connection</h3>
                <div className="space-y-3">
                  {[
                    { label: 'Token Expiry', value: 'Expires in 23 days', color: '#22C55E' },
                    { label: 'Rate Limit', value: '450 / 500 requests remaining', color: '#8B5CF6' },
                    { label: 'Last Token Refresh', value: '2 hours ago', color: '#94A3B8' },
                  ].map((item) => (
                    <div key={item.label} className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(139,92,246,0.04)' }}>
                      <span className="text-xs text-purple-300/50">{item.label}</span>
                      <span className="text-xs font-medium" style={{ color: item.color }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'logs' && (
            <motion.div
              key="logs"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="rounded-2xl border border-purple-500/15 bg-[#080B1A]/80 overflow-hidden"
            >
              <div className="p-5 border-b border-purple-500/10">
                <h3 className="text-xs font-semibold text-purple-300/80 uppercase tracking-wider">Activity Log</h3>
              </div>
              <div className="divide-y divide-purple-500/5">
                {logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-4">
                    <div
                      className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                        log.status === 'success' ? 'bg-green-400' : log.status === 'error' ? 'bg-red-400' : 'bg-yellow-400'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-white/80">{log.action}</p>
                      {log.details && <p className="text-[10px] text-purple-300/40 mt-0.5">{log.details}</p>}
                    </div>
                    <span className="text-[10px] text-purple-300/30 shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
