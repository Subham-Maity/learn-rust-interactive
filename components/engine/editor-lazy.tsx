'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { RustEditorProps } from './rust-editor';

const LazyRustEditor = dynamic(
  () => import('./rust-editor').then((m) => m.RustEditor),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[200px] rounded-xl border border-seam bg-plate p-4 font-mono text-sm text-ash animate-pulse">
        Loading Rust editor…
      </div>
    ),
  }
);

export function EditorLazy(props: RustEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activated, setActivated] = useState(false);

  useEffect(() => {
    if (activated) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setActivated(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setActivated(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [activated]);

  return (
    <div ref={containerRef}>
      {activated ? (
        <LazyRustEditor {...props} />
      ) : (
        <div className="rounded-xl border border-seam bg-plate p-4">
          <pre className="overflow-x-auto font-mono text-sm leading-[1.7] text-chalk">
            {props.value}
          </pre>
          <button
            type="button"
            onClick={() => setActivated(true)}
            className="mt-3 rounded-lg border border-seam bg-slab px-3 py-1.5 font-mono text-xs text-temper hover:border-temper"
          >
            Open interactive editor
          </button>
        </div>
      )}
    </div>
  );
}

