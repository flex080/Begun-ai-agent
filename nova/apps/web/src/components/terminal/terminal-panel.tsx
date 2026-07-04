'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TerminalTyping } from '@/components/effects/terminal-typing';

interface TerminalLine {
  id: string;
  text: string;
  type?: 'input' | 'output' | 'system' | 'error';
  animate?: boolean;
}

interface TerminalPanelProps {
  lines?: TerminalLine[];
  onClear?: () => void;
}

export function TerminalPanel({ lines = [], onClear }: TerminalPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  return (
    <div className="flex h-full flex-col" style={{ background: '#050505' }}>
      <div className="flex items-center justify-between px-4 py-2 border-b" style={{ borderColor: 'rgba(34,197,94,0.1)' }}>
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/40" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/40" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-500/40" />
          </div>
          <span className="text-[11px] tracking-wider ml-2" style={{ color: '#22C55E' }}>TERMINAL</span>
          <span className="w-1.5 h-1.5 rounded-full animate-pulse ml-1" style={{ background: '#22C55E', boxShadow: '0 0 6px #22C55E' }} />
        </div>
        {onClear && (
          <button
            onClick={onClear}
            className="text-[10px] bg-transparent border-0 cursor-pointer transition-colors"
            style={{ color: 'rgba(34,197,94,0.3)' }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'rgba(34,197,94,0.7)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(34,197,94,0.3)'}
          >
            clear
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed space-y-0.5" style={{ fontFamily: '"Cascadia Code", "JetBrains Mono", "SF Mono", ui-monospace, monospace' }}>
        <AnimatePresence initial={false}>
          {lines.map((line) => (
            <motion.div
              key={line.id}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.15 }}
              className={`${
                line.type === 'error' ? 'text-red-400' :
                line.type === 'system' ? 'text-purple-400' :
                line.type === 'input' ? 'text-green-400' :
                'text-green-300/70'
              }`}
            >
              {line.type === 'input' && (
                <span style={{ color: '#22C55E' }}>$ </span>
              )}
              {line.animate ? (
                <TerminalTyping text={line.text} speed={20} />
              ) : (
                <span>{line.text}</span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
