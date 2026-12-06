'use client';

import { useEffect, useState } from 'react';

export function ReadingProgress() {
  const [ratio, setRatio] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      if (max <= 0) {
        setRatio(0);
        return;
      }
      setRatio(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-14 left-0 right-0 z-30 h-[3px] bg-seam/40"
    >
      <div
        className="h-full transition-[width] duration-75"
        style={{
          width: `${ratio * 100}%`,
          backgroundColor: 'color-mix(in oklab, var(--color-ember), var(--color-verdigris) calc(var(--heat-done, 0) * 100%))',
        }}
      />
    </div>
  );
}

