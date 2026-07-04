'use client';

import { type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  intensity?: 'light' | 'medium' | 'strong';
  style?: React.CSSProperties;
}

const classMap = {
  light: 'glass-light',
  medium: 'glass-panel',
  strong: 'glass-panel-strong',
};

export function GlassCard({ children, className = '', intensity = 'medium', style }: GlassCardProps) {
  return (
    <motion.div
      className={`relative overflow-hidden ${classMap[intensity]} ${className}`}
      style={style}
      whileHover={{
        y: -2,
        transition: { duration: 0.25 },
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent pointer-events-none" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
      {children}
    </motion.div>
  );
}
