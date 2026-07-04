'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useCallback } from 'react';
import type { Integration } from '@/lib/integrations/types';

interface IntegrationModalProps {
  integration: Integration | null;
  open: boolean;
  onClose: () => void;
  onConnect: (id: string) => void;
}

export function IntegrationModal({ integration, open, onClose, onConnect }: IntegrationModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (open) document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, handleKeyDown]);

  if (!integration) return null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="relative w-full max-w-lg mx-4"
          >
            <div className="relative overflow-hidden rounded-2xl border border-purple-500/15 bg-[#080B1A] shadow-[0_0_60px_rgba(139,92,246,0.1)]">
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/[0.03] rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-500/[0.02] rounded-full blur-3xl pointer-events-none" />

              <div className="relative p-6 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold shrink-0"
                      style={{ background: `${integration.color}15`, color: integration.color, border: `1px solid ${integration.color}25` }}
                    >
                      {integration.icon}
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white">{integration.name}</h2>
                      <p className="text-xs text-purple-300/50 mt-0.5">{integration.category}</p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-purple-300/40 hover:text-white hover:bg-purple-500/10 transition-all"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                <div>
                  <p className="text-sm text-purple-300/70 leading-relaxed">{integration.description}</p>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-purple-300/80 uppercase tracking-wider mb-3">
                    BEGUN will be able to:
                  </h4>
                  <div className="space-y-2">
                    {integration.permissions.map((perm) => (
                      <motion.div
                        key={perm.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-start gap-3 p-2.5 rounded-lg"
                        style={{ background: 'rgba(139,92,246,0.04)' }}
                      >
                        <div className="w-5 h-5 rounded-full bg-green-500/10 flex items-center justify-center shrink-0 mt-0.5">
                          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-white/80">
                            {perm.name}
                            {perm.optional && <span className="text-purple-300/40 ml-1">(optional)</span>}
                          </p>
                          <p className="text-[10px] text-purple-300/40 mt-0.5">{perm.description}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-purple-300/80 uppercase tracking-wider mb-2">
                    Authentication
                  </h4>
                  <div className="flex items-center gap-2 text-xs text-purple-300/60">
                    <span
                      className="px-2 py-1 rounded-md text-[10px] font-medium"
                      style={{ background: 'rgba(139,92,246,0.08)', color: 'rgba(167,139,250,0.7)' }}
                    >
                      {integration.auth.type === 'oauth' ? 'OAuth 2.0' : integration.auth.type === 'api_key' ? 'API Key' : 'Basic Auth'}
                    </span>
                    <span className="text-purple-300/30">Encrypted tokens</span>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      onConnect(integration.id);
                      onClose();
                    }}
                    className="flex-1 py-2.5 rounded-xl text-sm font-medium text-white transition-all duration-300"
                    style={{
                      background: 'linear-gradient(135deg, #8B5CF6, #3B82F6)',
                      boxShadow: '0 0 20px rgba(139,92,246,0.25)',
                    }}
                  >
                    <span className="flex items-center justify-center gap-2">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" /><polyline points="10 17 15 12 10 7" /><line x1="15" y1="12" x2="3" y2="12" />
                      </svg>
                      Connect using {integration.auth.type === 'oauth' ? 'OAuth' : integration.auth.type === 'api_key' ? 'API Key' : 'Credentials'}
                    </span>
                  </button>
                  <button
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-xl text-sm font-medium text-purple-300/60 hover:text-white transition-all"
                    style={{ border: '1px solid rgba(139,92,246,0.15)' }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
