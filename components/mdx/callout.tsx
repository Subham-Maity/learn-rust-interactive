import { Info, Lightbulb, Warning } from '@phosphor-icons/react/dist/ssr';
import type { ReactNode } from 'react';

type CalloutVariant = 'info' | 'tip' | 'warning';

export function Callout({
  variant = 'info',
  title,
  children,
}: {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
}) {
  const styles: Record<CalloutVariant, { border: string; icon: ReactNode; label: string }> = {
    info: {
      border: 'border-temper/50 bg-slab',
      icon: <Info className="h-5 w-5 text-temper shrink-0" aria-hidden="true" />,
      label: 'Note',
    },
    tip: {
      border: 'border-verdigris/50 bg-slab',
      icon: <Lightbulb className="h-5 w-5 text-verdigris shrink-0" aria-hidden="true" />,
      label: 'Tip',
    },
    warning: {
      border: 'border-oxide/50 bg-slab',
      icon: <Warning className="h-5 w-5 text-oxide shrink-0" aria-hidden="true" />,
      label: 'Watch out',
    },
  };

  const current = styles[variant];

  return (
    <aside className={`my-6 rounded-xl border p-5 ${current.border}`}>
      <div className="flex items-start gap-3">
        {current.icon}
        <div className="min-w-0 flex-1">
          <p className="font-display text-sm font-semibold text-chalk">
            {title || current.label}
          </p>
          <div className="mt-1.5 text-base leading-relaxed text-ash [&>p]:m-0">
            {children}
          </div>
        </div>
      </div>
    </aside>
  );
}

