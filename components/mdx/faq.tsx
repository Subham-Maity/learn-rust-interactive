import type { ReactNode } from 'react';

export function Faq({ children }: { children: ReactNode }) {
  return <div className="my-8 space-y-3">{children}</div>;
}

export function FaqItem({
  question,
  children,
}: {
  question: string;
  children: ReactNode;
}) {
  return (
    <details className="group surface-slab rounded-xl px-5 py-4">
      <summary className="cursor-pointer list-none font-display text-base font-semibold text-chalk flex items-center justify-between gap-4">
        <span>{question}</span>
        <span className="font-mono text-xs text-ash group-open:rotate-45 transition-transform">+</span>
      </summary>
      <div className="mt-3 text-base leading-relaxed text-ash border-t border-seam pt-3">
        {children}
      </div>
    </details>
  );
}

