import type { Metadata } from 'next';
import './globals.css';
import { LayoutShell } from '@/components/layout/layout-shell';
import { GradientBackground } from '@/components/effects/gradient-bg';
import { ParticleBackground } from '@/components/effects/particle-bg';

export const metadata: Metadata = {
  title: 'BEGUN - Autonomous AI Workspace',
  description: 'Autonomous AI Workspace Powered by Grok',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <GradientBackground />
        <ParticleBackground />
        <LayoutShell>{children}</LayoutShell>
      </body>
    </html>
  );
}
