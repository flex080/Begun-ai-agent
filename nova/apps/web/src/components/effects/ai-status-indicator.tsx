'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { AgentStatus } from '@nova/shared';

const statusConfig: Record<AgentStatus, { label: string; color: string; icon: string }> = {
  idle: { label: 'Idle', color: 'bg-green-400', icon: '○' },
  thinking: { label: 'Thinking', color: 'bg-yellow-400', icon: '⟳' },
  executing: { label: 'Coding', color: 'bg-blue-400', icon: '⚡' },
  waiting_input: { label: 'Waiting', color: 'bg-purple-400', icon: '⋯' },
  error: { label: 'Error', color: 'bg-red-400', icon: '✕' },
  completed: { label: 'Ready', color: 'bg-green-400', icon: '✓' },
};

const statusMessages: Record<string, string[]> = {
  thinking: ['Analyzing...', 'Reasoning...', 'Thinking...', 'Processing...'],
  executing: ['Writing code...', 'Building...', 'Compiling...', 'Executing...', 'Running...'],
};

interface AIStatusIndicatorProps {
  status: AgentStatus;
}

export function AIStatusIndicator({ status }: AIStatusIndicatorProps) {
  const config = statusConfig[status] || statusConfig.idle;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={status}
        className="flex items-center gap-2"
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6 }}
        transition={{ duration: 0.2 }}
      >
        <motion.span
          className={`inline-block w-2 h-2 rounded-full ${config.color}`}
          animate={
            status === 'thinking' || status === 'executing'
              ? { scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }
              : { scale: 1, opacity: 1 }
          }
          transition={
            status === 'thinking' || status === 'executing'
              ? { duration: 1.2, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.3 }
          }
        />
        <motion.span
          className="text-xs font-medium"
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={
            status === 'thinking' || status === 'executing'
              ? { duration: 2, repeat: Infinity }
              : { duration: 0 }
          }
        >
          {config.label}
        </motion.span>
      </motion.div>
    </AnimatePresence>
  );
}
