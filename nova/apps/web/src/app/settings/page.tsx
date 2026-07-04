'use client';

import { useState, useEffect } from 'react';
import { GlassCard } from '@/components/effects/glass-card';
import { TerminalTyping } from '@/components/effects/terminal-typing';
import { MagneticButton } from '@/components/effects/magnetic-button';

interface Settings {
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  theme: 'dark' | 'light';
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings>({
    model: 'llama3.2:1b',
    temperature: 0.7,
    maxTokens: 2048,
    systemPrompt: 'You are BEGUN, an autonomous AI coding assistant.',
    theme: 'dark',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('http://localhost:8000/api/settings/')
      .then(r => r.json())
      .then(data => setSettings(prev => ({ ...prev, ...data })))
      .catch(() => {});
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await fetch('http://localhost:8000/api/settings/', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      await new Promise(r => setTimeout(r, 600));
    } catch {
      // silent
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 overflow-y-auto h-full space-y-6">
      <div>
        <h1 className="text-lg font-bold text-white tracking-wide" style={{ textShadow: '0 0 20px rgba(139,92,246,0.3)' }}>Settings</h1>
        <TerminalTyping text="Configure your workspace" speed={25} />
      </div>

      <GlassCard intensity="medium" className="p-5 space-y-5">
        <h2 className="text-xs font-semibold text-purple-300/80 tracking-wider">MODEL</h2>
        <div>
          <label className="text-[11px] text-purple-300/50 block mb-1.5">Model Name</label>
          <select
            value={settings.model}
            onChange={(e) => setSettings(s => ({ ...s, model: e.target.value }))}
            className="w-full glass-panel text-xs text-white px-3 py-2 rounded-lg border border-purple-500/20 focus:outline-none focus:ring-1 focus:ring-purple-500/40 appearance-none cursor-pointer"
            style={{ background: 'rgba(12,16,30,0.72)' }}
          >
            <option value="llama3.2:1b" className="bg-[#080B1A]">llama3.2:1b</option>
            <option value="llama3.2:3b" className="bg-[#080B1A]">llama3.2:3b</option>
            <option value="mistral:7b" className="bg-[#080B1A]">mistral:7b</option>
          </select>
        </div>

        <div>
          <label className="text-[11px] text-purple-300/50 block mb-1.5">
            Temperature: {settings.temperature}
          </label>
          <input
            type="range"
            min="0"
            max="2"
            step="0.1"
            value={settings.temperature}
            onChange={(e) => setSettings(s => ({ ...s, temperature: parseFloat(e.target.value) }))}
            className="w-full accent-purple-500"
          />
        </div>

        <div>
          <label className="text-[11px] text-purple-300/50 block mb-1.5">Max Tokens</label>
          <input
            type="number"
            value={settings.maxTokens}
            onChange={(e) => setSettings(s => ({ ...s, maxTokens: parseInt(e.target.value) || 2048 }))}
            className="w-full glass-panel text-xs text-white px-3 py-2 rounded-lg border border-purple-500/20 focus:outline-none focus:ring-1 focus:ring-purple-500/40"
            style={{ background: 'rgba(12,16,30,0.72)' }}
          />
        </div>
      </GlassCard>

      <GlassCard intensity="medium" className="p-5 space-y-4">
        <h2 className="text-xs font-semibold text-purple-300/80 tracking-wider">SYSTEM PROMPT</h2>
        <textarea
          value={settings.systemPrompt}
          onChange={(e) => setSettings(s => ({ ...s, systemPrompt: e.target.value }))}
          rows={5}
          className="w-full glass-panel text-xs text-white px-3 py-2 rounded-lg border border-purple-500/20 focus:outline-none focus:ring-1 focus:ring-purple-500/40 resize-none"
          style={{ background: 'rgba(12,16,30,0.72)' }}
        />
      </GlassCard>

      <div className="flex justify-end">
        <MagneticButton
          onClick={save}
          disabled={saving}
          className="px-6 py-2.5 rounded-xl text-xs font-medium text-white cursor-pointer border-0 disabled:opacity-50"
          style={{
            background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(59,130,246,0.2))',
            border: '1px solid rgba(139,92,246,0.3)',
          }}
          strength={0.3}
        >
          {saving ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin" width="12" height="12" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="31.4 31.4" />
              </svg>
              Saving...
            </span>
          ) : 'Save Settings'}
        </MagneticButton>
      </div>
    </div>
  );
}
