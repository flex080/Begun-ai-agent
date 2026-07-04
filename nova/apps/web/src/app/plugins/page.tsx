'use client';

import { useState, useEffect } from 'react';
import { GlassCard } from '@/components/effects/glass-card';
import { TerminalTyping } from '@/components/effects/terminal-typing';
import { MagneticButton } from '@/components/effects/magnetic-button';

interface Plugin {
  id: string;
  name: string;
  description: string;
  version: string;
  active: boolean;
  author?: string;
}

export default function PluginsPage() {
  const [plugins, setPlugins] = useState<Plugin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8000/api/plugins/')
      .then(r => r.json())
      .then(data => {
        const all: Plugin[] = [];
        if (data.builtin) {
          data.builtin.forEach((p: any) => all.push({ id: p.id, name: p.name, description: p.description, version: p.version, active: p.status === 'active', author: 'BEGUN' }));
        }
        if (data.external) {
          data.external.forEach((p: any) => all.push({ id: p.id, name: p.name, description: p.description, version: p.version, active: p.status === 'active', author: 'Community' }));
        }
        setPlugins(all);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const togglePlugin = async (id: string, active: boolean) => {
    try {
      await fetch(`http://localhost:8000/api/plugins/${id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !active }),
      });
      setPlugins(prev => prev.map(p => p.id === id ? { ...p, active: !active } : p));
    } catch {
      // silent
    }
  };

  return (
    <div className="p-6 overflow-y-auto h-full space-y-6">
      <div>
        <h1 className="text-lg font-bold text-white tracking-wide" style={{ textShadow: '0 0 20px rgba(139,92,246,0.3)' }}>Plugins</h1>
        <TerminalTyping text="Extend BEGUN with plugins" speed={25} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-36 rounded-2xl animate-shimmer" style={{ background: 'rgba(139,92,246,0.05)' }} />
          ))}
        </div>
      ) : plugins.length === 0 ? (
        <GlassCard intensity="medium" className="p-8 text-center">
          <p className="text-xs text-purple-300/50">No plugins available</p>
          <p className="text-[10px] text-purple-300/30 mt-1">Plugins will appear here once the backend provides them.</p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {plugins.map((plugin) => (
            <GlassCard key={plugin.id} intensity={plugin.active ? 'strong' : 'medium'} className="p-5">
              <div className="flex flex-col h-full">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{plugin.name}</h3>
                    {plugin.author && (
                      <p className="text-[10px] text-purple-300/30 mt-0.5">by {plugin.author}</p>
                    )}
                  </div>
                  <div
                    className={`text-[10px] px-1.5 py-0.5 rounded ${
                      plugin.active
                        ? 'text-purple-300 border border-purple-500/30'
                        : 'text-purple-300/30 border border-purple-500/10'
                    }`}
                  >
                    v{plugin.version}
                  </div>
                </div>
                <p className="text-xs text-purple-300/60 flex-1">{plugin.description}</p>
                <div className="mt-4 flex items-center justify-between">
                  <MagneticButton
                    onClick={() => togglePlugin(plugin.id, plugin.active)}
                    className={`px-4 py-1.5 rounded-lg text-[10px] font-medium cursor-pointer border-0 ${
                      plugin.active
                        ? 'text-white'
                        : 'text-purple-300/50 hover:text-white'
                    }`}
                    style={{
                      background: plugin.active
                        ? 'rgba(139,92,246,0.2)'
                        : 'rgba(139,92,246,0.05)',
                      border: `1px solid ${
                        plugin.active ? 'rgba(139,92,246,0.3)' : 'rgba(139,92,246,0.1)'
                      }`,
                      boxShadow: plugin.active ? '0 0 20px rgba(139,92,246,0.15)' : 'none',
                    }}
                    strength={0.2}
                  >
                    {plugin.active ? 'Active' : 'Inactive'}
                  </MagneticButton>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
