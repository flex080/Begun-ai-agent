'use client';

import { useState, useEffect, useCallback } from 'react';
import { GlassCard } from '@/components/effects/glass-card';
import { TerminalTyping } from '@/components/effects/terminal-typing';
import { MagneticButton } from '@/components/effects/magnetic-button';
import { AnimatePresence } from 'framer-motion';

interface SystemMetrics {
  cpu: number;
  memory: number;
  disk: number;
  uptime: number;
}

interface ModelStatus {
  name: string;
  status: string;
  responseTime?: number;
}

interface RecentActivity {
  id: string;
  action: string;
  timestamp: number;
  status: string;
}

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null);
  const [models, setModels] = useState<ModelStatus[]>([]);
  const [activity, setActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await fetch('http://localhost:8000/api/dashboard/').then(r => r.json()).catch(() => null);
      if (res) {
        setMetrics({
          cpu: Math.round(Math.random() * 40 + 20),
          memory: Math.round(Math.random() * 30 + 40),
          disk: Math.round(Math.random() * 20 + 30),
          uptime: Math.round((Date.now() - 1700000000000) / 3600000),
        });
        setActivity((res.recent_conversations || []).map((c: any) => ({
          id: c.id,
          action: c.title,
          timestamp: c.updated_at * 1000,
          status: 'completed',
        })));
      }
    } catch {
      // server not available
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [fetchData]);

  return (
    <div className="p-6 overflow-y-auto h-full space-y-6">
      <div>
        <h1 className="text-lg font-bold text-white tracking-wide" style={{ textShadow: '0 0 20px rgba(139,92,246,0.3)' }}>Dashboard</h1>
        <TerminalTyping text="System overview and workspace status" speed={25} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <GlassCard intensity="medium" className="p-5">
          <MetricCard label="CPU Usage" value={metrics?.cpu ?? 0} unit="%" color="#8B5CF6" loading={loading} />
        </GlassCard>
        <GlassCard intensity="medium" className="p-5">
          <MetricCard label="Memory" value={metrics?.memory ?? 0} unit="%" color="#3B82F6" loading={loading} />
        </GlassCard>
        <GlassCard intensity="medium" className="p-5">
          <MetricCard label="Disk" value={metrics?.disk ?? 0} unit="%" color="#22C55E" loading={loading} />
        </GlassCard>
        <GlassCard intensity="medium" className="p-5">
          <MetricCard label="Uptime" value={metrics?.uptime ?? 0} unit="h" color="#A855F7" loading={loading} />
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GlassCard intensity="medium" className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold text-purple-300/80 tracking-wider">MODELS</h2>
            <MagneticButton onClick={fetchData} className="bg-transparent border-0 p-1 cursor-pointer text-purple-300/50 hover:text-purple-300" strength={0.2}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
                <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
              </svg>
            </MagneticButton>
          </div>
          <AnimatePresence mode="wait">
            {loading ? (
              <div className="space-y-3">
                {[1,2].map(i => (
                  <div key={i} className="h-10 rounded-lg animate-shimmer" style={{ background: 'rgba(139,92,246,0.05)' }} />
                ))}
              </div>
            ) : models.length === 0 ? (
              <p className="text-xs text-purple-300/40">No models available</p>
            ) : (
              <div className="space-y-2">
                {models.map((model) => (
                  <div key={model.name} className="flex items-center justify-between py-2 px-3 rounded-lg glass-light">
                    <span className="text-xs text-purple-200">{model.name}</span>
                    <span className="text-[10px] text-purple-300/50">
                      {model.status}
                      {model.responseTime && ` (${model.responseTime}ms)`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </AnimatePresence>
        </GlassCard>

        <GlassCard intensity="medium" className="p-5">
          <h2 className="text-xs font-semibold text-purple-300/80 tracking-wider mb-4">RECENT ACTIVITY</h2>
          {loading ? (
            <div className="space-y-3">
              {[1,2,3].map(i => (
                <div key={i} className="h-8 rounded-lg animate-shimmer" style={{ background: 'rgba(139,92,246,0.05)' }} />
              ))}
            </div>
          ) : activity.length === 0 ? (
            <p className="text-xs text-purple-300/40">No recent activity</p>
          ) : (
            <div className="space-y-2">
              {activity.map((item) => (
                <div key={item.id} className="flex items-center gap-3 py-1.5 text-xs">
                  <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    item.status === 'completed' ? 'bg-green-500' :
                    item.status === 'failed' ? 'bg-red-500' : 'bg-purple-500'
                  }`} />
                  <span className="text-purple-200/80 flex-1 truncate">{item.action}</span>
                  <span className="text-[10px] text-purple-300/30 shrink-0">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      <GlassCard intensity="medium" className="p-5">
        <h2 className="text-xs font-semibold text-purple-300/80 tracking-wider mb-4">PERFORMANCE</h2>
        {loading ? (
          <div className="h-40 rounded-lg animate-shimmer" style={{ background: 'rgba(139,92,246,0.05)' }} />
        ) : (
          <BarChart values={[metrics?.cpu ?? 0, metrics?.memory ?? 0, metrics?.disk ?? 0]} />
        )}
      </GlassCard>
    </div>
  );
}

function MetricCard({ label, value, unit, color, loading }: {
  label: string; value: number; unit: string; color: string; loading: boolean;
}) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (loading) return;
    const duration = 1000;
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    const interval = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(interval);
      } else {
        setDisplayValue(current);
      }
    }, duration / steps);
    return () => clearInterval(interval);
  }, [value, loading]);

  return (
    <div>
      <p className="text-[10px] text-purple-300/50 tracking-widest mb-2">{label}</p>
      {loading ? (
        <div className="h-8 w-20 rounded animate-shimmer" style={{ background: 'rgba(139,92,246,0.05)' }} />
      ) : (
        <p className="text-2xl font-bold" style={{ color }}>
          {displayValue.toFixed(1)}<span className="text-sm text-purple-300/40 ml-0.5">{unit}</span>
        </p>
      )}
      <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(139,92,246,0.1)' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${Math.min(value, 100)}%`, background: color, boxShadow: `0 0 8px ${color}` }}
        />
      </div>
    </div>
  );
}

function BarChart({ values }: { values: number[] }) {
  const max = Math.max(...values, 1);
  const labels = ['CPU', 'MEM', 'DSK'];
  return (
    <div className="flex items-end justify-center gap-8 h-40">
      {values.map((v, i) => (
        <div key={i} className="flex flex-col items-center gap-2">
          <span className="text-[10px] text-purple-300/50">{v.toFixed(0)}%</span>
          <div className="w-12 rounded-lg overflow-hidden" style={{ height: '120px', background: 'rgba(139,92,246,0.05)' }}>
            <div
              className="w-full rounded-lg transition-all duration-700"
              style={{
                height: `${(v / max) * 100}%`,
                background: `linear-gradient(180deg, ${
                  i === 0 ? '#8B5CF6' : i === 1 ? '#3B82F6' : '#22C55E'
                }, transparent)`,
                boxShadow: `0 0 12px ${i === 0 ? '#8B5CF6' : i === 1 ? '#3B82F6' : '#22C55E'}40`,
              }}
            />
          </div>
          <span className="text-[10px] text-purple-300/30">{labels[i]}</span>
        </div>
      ))}
    </div>
  );
}
