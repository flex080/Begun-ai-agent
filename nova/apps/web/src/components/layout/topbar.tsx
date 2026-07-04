'use client';

import { useAgent } from '@/components/agent/agent-context';
import { AIStatusIndicator } from '@/components/effects/ai-status-indicator';
import { MagneticButton } from '@/components/effects/magnetic-button';

interface TopBarProps {
  onToggleSidebar: () => void;
  onToggleRightPanel: () => void;
}

export function TopBar({ onToggleSidebar, onToggleRightPanel }: TopBarProps) {
  const { state } = useAgent();

  return (
    <header className="flex h-14 items-center justify-between border-b border-purple-500/10 px-5 glass-light shrink-0 rounded-none">
      <div className="flex items-center gap-4">
        <MagneticButton
          onClick={onToggleSidebar}
          className="text-purple-300/70 hover:text-white bg-transparent border-0 p-1.5 cursor-pointer"
          strength={0.2}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </MagneticButton>
        <div className="flex items-center gap-3">
          <span className="font-bold text-sm tracking-wider text-white" style={{ textShadow: '0 0 20px rgba(139,92,246,0.3)' }}>
            BEGUN
          </span>
          <span className="text-[10px] text-purple-300/50 px-2 py-0.5 rounded-full border border-purple-500/20">0.1.0</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {state.status !== 'idle' && (
          <AIStatusIndicator status={state.status} />
        )}
        <MagneticButton
          onClick={onToggleRightPanel}
          className="text-purple-300/70 hover:text-white bg-transparent border-0 p-1.5 cursor-pointer"
          strength={0.2}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </MagneticButton>
      </div>
    </header>
  );
}
