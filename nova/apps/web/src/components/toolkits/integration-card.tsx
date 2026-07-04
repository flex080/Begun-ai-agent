'use client';

import { motion } from 'framer-motion';
import type { Integration } from '@/lib/integrations/types';

interface IntegrationCardProps {
  integration: Integration;
  onConnect: (integration: Integration) => void;
  onManage: (integration: Integration) => void;
}

export function IntegrationCard({ integration, onConnect, onManage }: IntegrationCardProps) {
  const isConnected = integration.status === 'connected';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="group relative overflow-hidden rounded-2xl border border-purple-500/10 bg-[#080B1A]/80 backdrop-blur-sm transition-all duration-300 hover:border-purple-500/25 hover:shadow-[0_0_30px_rgba(139,92,246,0.12)]"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/[0.03] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/[0.02] rounded-full blur-3xl pointer-events-none" />

      <div className="relative p-5 flex flex-col h-full">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold shrink-0"
              style={{ background: `${integration.color}15`, color: integration.color, border: `1px solid ${integration.color}25` }}
            >
              {integration.icon}
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white/90">{integration.name}</h3>
              <p className="text-[10px] text-purple-300/40 mt-0.5">{integration.category}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {isConnected ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium"
                style={{ background: 'rgba(34,197,94,0.12)', color: '#22C55E', border: '1px solid rgba(34,197,94,0.2)' }}
              >
                <motion.span
                  className="w-1.5 h-1.5 rounded-full bg-green-400 shrink-0"
                  animate={{ opacity: [1, 0.3, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                Connected
              </motion.div>
            ) : (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-medium text-purple-300/40 border border-purple-500/10">
                Not Connected
              </span>
            )}
          </div>
        </div>

        <p className="text-xs text-purple-300/60 leading-relaxed mb-4 flex-1">
          {integration.description}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {integration.capabilities.slice(0, 3).map((cap) => (
            <span
              key={cap}
              className="px-2 py-0.5 rounded-md text-[10px] font-medium"
              style={{ background: 'rgba(139,92,246,0.08)', color: 'rgba(167,139,250,0.7)' }}
            >
              {cap}
            </span>
          ))}
          {integration.capabilities.length > 3 && (
            <span className="px-2 py-0.5 rounded-md text-[10px] text-purple-300/30">
              +{integration.capabilities.length - 3}
            </span>
          )}
        </div>

        <button
          onClick={() => isConnected ? onManage(integration) : onConnect(integration)}
          className="relative w-full py-2 rounded-xl text-xs font-medium transition-all duration-300 overflow-hidden"
          style={
            isConnected
              ? {
                  background: 'rgba(139,92,246,0.1)',
                  color: '#8B5CF6',
                  border: '1px solid rgba(139,92,246,0.2)',
                }
              : {
                  background: 'linear-gradient(135deg, rgba(139,92,246,0.2), rgba(59,130,246,0.1))',
                  color: '#C4B5FD',
                  border: '1px solid rgba(139,92,246,0.2)',
                }
          }
        >
          <span className="relative z-10 flex items-center justify-center gap-2">
            {isConnected ? (
              <>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                Manage
              </>
            ) : (
              <>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" />
                </svg>
                Connect
              </>
            )}
          </span>
        </button>
      </div>
    </motion.div>
  );
}
