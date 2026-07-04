'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/effects/glass-card';
import { TerminalTyping } from '@/components/effects/terminal-typing';
import { MagneticButton } from '@/components/effects/magnetic-button';

interface Project {
  id: string;
  name: string;
  description: string;
  language: string;
  lastModified: number;
  fileCount: number;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    fetch('http://localhost:8000/api/workspace/')
      .then(r => r.json())
      .then(data => {
        setProjects(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const createProject = async () => {
    if (!newName.trim()) return;
    try {
      const res = await fetch('http://localhost:8000/api/workspace/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, root_path: `/tmp/nova/${newName}` }),
      });
      const project = await res.json();
      setProjects(prev => [...prev, project]);
      setNewName('');
      setShowNew(false);
    } catch {
      // silent
    }
  };

  const deleteProject = async (id: string) => {
    try {
      await fetch(`http://localhost:8000/api/workspace/${id}`, { method: 'DELETE' });
      setProjects(prev => prev.filter(p => p.id !== id));
    } catch {
      // silent
    }
  };

  return (
    <div className="p-6 overflow-y-auto h-full space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-lg font-bold text-white tracking-wide" style={{ textShadow: '0 0 20px rgba(139,92,246,0.3)' }}>Projects</h1>
          <TerminalTyping text="Manage your workspaces" speed={25} />
        </div>
        <MagneticButton
          onClick={() => setShowNew(true)}
          className="px-4 py-2 rounded-xl text-xs font-medium text-white cursor-pointer border-0"
          style={{
            background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(59,130,246,0.2))',
            border: '1px solid rgba(139,92,246,0.3)',
          }}
          strength={0.3}
        >
          + New Project
        </MagneticButton>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3].map(i => (
            <div key={i} className="h-40 rounded-2xl animate-shimmer" style={{ background: 'rgba(139,92,246,0.05)' }} />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <GlassCard intensity="medium" className="p-8 text-center">
          <p className="text-xs text-purple-300/50">No projects yet</p>
          <p className="text-[10px] text-purple-300/30 mt-1">Create your first project to get started.</p>
        </GlassCard>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => (
            <GlassCard key={project.id} intensity="medium" className="p-5">
              <div className="flex flex-col h-full">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-sm font-semibold text-white">{project.name}</h3>
                  <span className="text-[10px] text-purple-300/40 px-1.5 py-0.5 rounded border border-purple-500/10">
                    {project.language}
                  </span>
                </div>
                <p className="text-xs text-purple-300/60 flex-1 line-clamp-2">{project.description}</p>
                <div className="mt-4 flex items-center justify-between text-[10px] text-purple-300/30">
                  <span>{project.fileCount} files</span>
                  <span>{new Date(project.lastModified).toLocaleDateString()}</span>
                </div>
                <div className="mt-3 flex gap-2">
                  <MagneticButton
                    onClick={() => window.location.href = `/projects/${project.id}`}
                    className="flex-1 px-3 py-1.5 rounded-lg text-[10px] text-white cursor-pointer border-0"
                    style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.2)' }}
                    strength={0.2}
                  >
                    Open
                  </MagneticButton>
                  <MagneticButton
                    onClick={() => deleteProject(project.id)}
                    className="px-3 py-1.5 rounded-lg text-[10px] cursor-pointer border-0"
                    style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: 'rgba(239,68,68,0.6)' }}
                    strength={0.2}
                  >
                    Delete
                  </MagneticButton>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showNew && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center"
            style={{ background: 'rgba(5,8,22,0.8)' }}
            onClick={() => setShowNew(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              onClick={(e) => e.stopPropagation()}
            >
              <GlassCard intensity="strong" className="p-6 w-80">
                <h2 className="text-sm font-semibold text-white mb-4">New Project</h2>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Project name"
                  className="w-full glass-panel text-xs text-white px-3 py-2 rounded-lg border border-purple-500/20 focus:outline-none focus:ring-1 focus:ring-purple-500/40 mb-4"
                  style={{ background: 'rgba(12,16,30,0.72)' }}
                  onKeyDown={(e) => e.key === 'Enter' && createProject()}
                  autoFocus
                />
                <div className="flex gap-2 justify-end">
                  <button
                    onClick={() => setShowNew(false)}
                    className="px-4 py-2 rounded-lg text-[10px] text-purple-300/50 hover:text-white bg-transparent border border-purple-500/10 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <MagneticButton
                    onClick={createProject}
                    disabled={!newName.trim()}
                    className="px-4 py-2 rounded-lg text-[10px] text-white cursor-pointer border-0 disabled:opacity-40"
                    style={{
                      background: 'linear-gradient(135deg, rgba(139,92,246,0.3), rgba(59,130,246,0.2))',
                      border: '1px solid rgba(139,92,246,0.3)',
                    }}
                    strength={0.2}
                  >
                    Create
                  </MagneticButton>
                </div>
              </GlassCard>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
