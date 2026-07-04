'use client';

import { useEffect, useRef } from 'react';

export function GradientBackground() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let angle = 0;
    const interval = setInterval(() => {
      angle = (angle + 0.08) % 360;
      el.style.background = `
        radial-gradient(ellipse 70% 50% at 0% 10%, rgba(139,92,246,0.12) 0%, transparent 60%),
        radial-gradient(ellipse 60% 40% at 100% 20%, rgba(59,130,246,0.08) 0%, transparent 50%),
        radial-gradient(ellipse 50% 60% at 50% 100%, rgba(139,92,246,0.06) 0%, transparent 40%),
        radial-gradient(ellipse 40% 30% at 30% 60%, rgba(59,130,246,0.05) 0%, transparent 30%),
        linear-gradient(${angle}deg,
          rgba(139,92,246,0.04) 0%,
          rgba(59,130,246,0.03) 25%,
          rgba(139,92,246,0.04) 50%,
          rgba(59,130,246,0.03) 75%,
          rgba(139,92,246,0.04) 100%
        )
      `;
    }, 80);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      ref={ref}
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{
        background: `
          radial-gradient(ellipse 70% 50% at 0% 10%, rgba(139,92,246,0.12) 0%, transparent 60%),
          radial-gradient(ellipse 60% 40% at 100% 20%, rgba(59,130,246,0.08) 0%, transparent 50%),
          radial-gradient(ellipse 50% 60% at 50% 100%, rgba(139,92,246,0.06) 0%, transparent 40%)
        `,
      }}
    />
  );
}
