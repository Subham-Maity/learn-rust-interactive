'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ListBullets } from '@phosphor-icons/react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import type { PhaseMeta } from '@/lib/curriculum/types';
import { useProgressHydrated, useProgressStore } from '@/lib/progress/store';

function TopicList({
  phase,
  currentTopicId,
  onSelect,
}: {
  phase: PhaseMeta;
  currentTopicId: string;
  onSelect?: () => void;
}) {
  const hydrated = useProgressHydrated();
  const topicsProgress = useProgressStore((s) => s.progress.topics);

  return (
    <nav aria-label={`Phase ${phase.id} topics`}>
      <p className="mb-3 font-mono text-xs text-ash">
        Phase {String(phase.id).padStart(2, '0')} · {phase.title}
      </p>
      <ol className="space-y-1.5">
        {phase.topics.map((t) => {
          const isCurrent = t.id === currentTopicId;
          const isDone = hydrated && Boolean(topicsProgress[t.id]?.completedAt);
          return (
            <li key={t.id}>
              <Link
                href={`/learn/${phase.id}/${t.id}`}
                onClick={onSelect}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs transition-colors ${
                  isCurrent
                    ? 'bg-plate text-chalk font-semibold border border-ember/50'
                    : 'text-ash hover:text-chalk hover:bg-slab'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    isDone
                      ? 'bg-verdigris'
                      : isCurrent
                      ? 'bg-ember'
                      : 'border border-seam bg-transparent'
                  }`}
                />
                <span className="num font-mono text-[11px]">{t.id}</span>
                <span className="truncate">{t.title}</span>
              </Link>
            </li>
          );
        })}
        <li>
          <Link
            href={`/learn/${phase.id}/boss`}
            onClick={onSelect}
            className="mt-2 flex items-center gap-2.5 rounded-lg border border-brass/30 px-3 py-2 text-xs text-brass hover:bg-slab transition-colors"
          >
            <span>Boss Fight</span>
          </Link>
        </li>
      </ol>
    </nav>
  );
}

export function TopicRail({
  phase,
  currentTopicId,
}: {
  phase: PhaseMeta;
  currentTopicId: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <aside className="hidden xl:block w-64 shrink-0">
        <div className="sticky top-20 surface-slab rounded-2xl p-4">
          <TopicList phase={phase} currentTopicId={currentTopicId} />
        </div>
      </aside>

      <div className="xl:hidden fixed bottom-4 left-4 z-30">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-seam bg-plate px-4 py-2 font-mono text-xs font-semibold text-chalk shadow-lg"
            >
              <ListBullets className="h-4 w-4 text-ember" aria-hidden="true" />
              <span>Topics</span>
            </button>
          </SheetTrigger>
          <SheetContent side="bottom" className="surface-float max-h-[75vh] overflow-y-auto text-chalk">
            <SheetHeader>
              <SheetTitle className="font-display text-lg font-bold text-chalk">
                Phase {phase.id} Topics
              </SheetTitle>
            </SheetHeader>
            <div className="mt-4">
              <TopicList
                phase={phase}
                currentTopicId={currentTopicId}
                onSelect={() => setOpen(false)}
              />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
}

