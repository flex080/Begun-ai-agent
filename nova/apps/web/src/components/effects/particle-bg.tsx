'use client';

import { useEffect, useRef, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
  hue: number;
  twinkleSpeed: number;
  twinklePhase: number;
}

export function ParticleBackground({ count = 50 }: { count?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const rafRef = useRef<number>(0);

  const initParticles = useCallback((w: number, h: number): Particle[] => {
    const stars: Particle[] = Array.from({ length: Math.floor(count * 0.6) }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      size: Math.random() * 1.2 + 0.3,
      opacity: Math.random() * 0.6 + 0.2,
      hue: 260 + Math.random() * 40,
      twinkleSpeed: Math.random() * 2 + 1,
      twinklePhase: Math.random() * Math.PI * 2,
    }));
    const nebulaParticles: Particle[] = Array.from({ length: Math.floor(count * 0.4) }, () => ({
      x: Math.random() * w,
      y: Math.random() * w * 0.3 + h * 0.2,
      vx: (Math.random() - 0.5) * 0.05,
      vy: (Math.random() - 0.5) * 0.05,
      size: Math.random() * 8 + 3,
      opacity: Math.random() * 0.06 + 0.02,
      hue: 220 + Math.random() * 60,
      twinkleSpeed: 0,
      twinklePhase: 0,
    }));
    return [...stars, ...nebulaParticles];
  }, [count]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const onMouse = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMouse);

    let particles = initParticles(canvas.width, canvas.height);
    let time = 0;

    const animate = () => {
      time += 0.01;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        const dx = mouseRef.current.x - p.x;
        const dy = mouseRef.current.y - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 200) {
          p.vx -= dx * 0.00005;
          p.vy -= dy * 0.00005;
        }
        if (Math.abs(p.vx) > 0.5) p.vx *= 0.98;
        if (Math.abs(p.vy) > 0.5) p.vy *= 0.98;

        const twinkle = p.twinkleSpeed > 0
          ? 0.5 + 0.5 * Math.sin(time * p.twinkleSpeed + p.twinklePhase)
          : 1;
        const alpha = p.opacity * twinkle;

        if (p.size > 3) {
          ctx.beginPath();
          const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          gradient.addColorStop(0, `hsla(${p.hue}, 70%, 60%, ${alpha})`);
          gradient.addColorStop(1, `hsla(${p.hue}, 70%, 60%, 0)`);
          ctx.fillStyle = gradient;
          ctx.fillRect(p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `hsla(${p.hue}, 80%, 80%, ${alpha})`;
          ctx.fill();
        }
      }

      for (let i = 0; i < particles.length; i++) {
        if (particles[i].size > 3) continue;
        for (let j = i + 1; j < particles.length; j++) {
          if (particles[j].size > 3) continue;
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 100) {
            const alpha = (1 - dist / 100) * 0.12;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `hsla(260, 60%, 70%, ${alpha})`;
            ctx.lineWidth = 0.4;
            ctx.stroke();
          }
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouse);
    };
  }, [initParticles]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 pointer-events-none"
    />
  );
}
