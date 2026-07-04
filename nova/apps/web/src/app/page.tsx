'use client';

import { motion } from 'framer-motion';
import { ChatPanel } from '@/components/chat/chat-panel';
import { TerminalPanel } from '@/components/terminal/terminal-panel';

export default function Home() {
  return (
    <motion.div
      className="flex h-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex-1 overflow-hidden">
        <ChatPanel />
      </div>
      <motion.aside
        className="w-80 border-l border-purple-500/10 overflow-hidden flex flex-col shrink-0"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
      >
        <TerminalPanel />
      </motion.aside>
    </motion.div>
  );
}
