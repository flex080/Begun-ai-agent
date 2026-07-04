'use client';

import { useState } from 'react';
import { GlassCard } from '@/components/effects/glass-card';
import { TerminalTyping } from '@/components/effects/terminal-typing';
import { MagneticButton } from '@/components/effects/magnetic-button';

export default function BrowserPage() {
  const [url, setUrl] = useState('https://example.com');
  const [view, setView] = useState<'preview' | 'source'>('preview');

  return (
    <div className="p-6 overflow-y-auto h-full space-y-6">
      <div>
        <h1 className="text-lg font-bold text-white tracking-wide" style={{ textShadow: '0 0 20px rgba(139,92,246,0.3)' }}>Browser</h1>
        <TerminalTyping text="Browse and inspect web pages" speed={25} />
      </div>

      <GlassCard intensity="medium" className="p-4">
        <div className="flex items-center gap-2">
          <div className="flex-1 relative">
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter URL..."
              className="w-full glass-panel text-xs text-white px-4 py-2 rounded-lg border border-purple-500/20 focus:outline-none focus:ring-1 focus:ring-purple-500/40 pr-10"
              style={{ background: 'rgba(12,16,30,0.72)' }}
              onKeyDown={(e) => e.key === 'Enter' && setUrl(url)}
            />
            <div className="absolute right-3 top-1/2 -translate-y-1/2">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-purple-300/30">
                <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
              </svg>
            </div>
          </div>
          <MagneticButton
            onClick={() => setUrl(url)}
            className="px-4 py-2 rounded-lg text-xs font-medium text-white cursor-pointer border-0"
            style={{
              background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(59,130,246,0.2))',
              border: '1px solid rgba(139,92,246,0.3)',
            }}
            strength={0.3}
          >
            Navigate
          </MagneticButton>
        </div>
      </GlassCard>

      <GlassCard intensity="strong" className="flex flex-col" style={{ minHeight: '400px' }}>
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-purple-500/10">
          <button
            onClick={() => setView('preview')}
            className={`text-[10px] px-3 py-1 rounded-lg transition-all cursor-pointer border-0 ${
              view === 'preview'
                ? 'text-white'
                : 'text-purple-300/40 hover:text-purple-300/70'
            }`}
            style={{
              background: view === 'preview' ? 'rgba(139,92,246,0.15)' : 'transparent',
              border: view === 'preview' ? '1px solid rgba(139,92,246,0.2)' : '1px solid transparent',
            }}
          >
            Preview
          </button>
          <button
            onClick={() => setView('source')}
            className={`text-[10px] px-3 py-1 rounded-lg transition-all cursor-pointer border-0 ${
              view === 'source'
                ? 'text-white'
                : 'text-purple-300/40 hover:text-purple-300/70'
            }`}
            style={{
              background: view === 'source' ? 'rgba(139,92,246,0.15)' : 'transparent',
              border: view === 'source' ? '1px solid rgba(139,92,246,0.2)' : '1px solid transparent',
            }}
          >
            Source
          </button>
        </div>
        <div className="flex-1 p-4 text-xs text-purple-300/40 flex items-center justify-center">
          {view === 'preview' ? (
            <div className="text-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-2 text-purple-300/20">
                <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
              <p>Page preview will render here</p>
              <p className="text-[10px] mt-1">Navigate to a URL to see the preview</p>
            </div>
          ) : (
            <div className="text-center">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="mx-auto mb-2 text-purple-300/20">
                <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
              </svg>
              <p>Source code will display here</p>
              <p className="text-[10px] mt-1">Toggle to see HTML source</p>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
}
