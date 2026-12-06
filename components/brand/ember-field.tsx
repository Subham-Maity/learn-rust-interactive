'use client';

import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface Ember {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  alpha: number;
}

export function EmberField({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) return;
    if (typeof window === 'undefined' || window.innerWidth < 768) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particles: Ember[] = Array.from({ length: 40 }, () => ({
      x: Math.random() * (width || 1200),
      y: Math.random() * (height || 600),
      vy: 14 + Math.random() * 24,
      vx: (Math.random() - 0.5) * 8,
      r: 1 + Math.random() * 1.8,
      alpha: 0.15 + Math.random() * 0.3,
    }));

    let visible = true;
    let docVisible = !document.hidden;
    let rafId: number | null = null;
    let lastTime = performance.now();

    const draw = (now: number) => {
      if (!visible || !docVisible) {
        rafId = null;
        return;
      }
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      ctx.beginPath();
      for (const p of particles) {
        p.y -= p.vy * dt;
        p.x += p.vx * dt;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        ctx.moveTo(p.x + p.r, p.y);
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      }
      ctx.fillStyle = 'rgba(255, 122, 51, 0.28)';
      ctx.fill();

      rafId = requestAnimationFrame(draw);
    };

    const start = () => {
      if (rafId === null && visible && docVisible) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(draw);
      }
    };

    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) start();
    });
    observer.observe(canvas);

    const onVis = () => {
      docVisible = !document.hidden;
      if (docVisible) start();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', resize);

    start();

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('resize', resize);
    };
  }, [reduce]);

  if (reduce) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none hidden md:block ${className}`}
    />
  );
}

