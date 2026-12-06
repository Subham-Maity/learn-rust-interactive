'use client';

import { Check } from '@phosphor-icons/react';
import { useProgressHydrated, useProgressStore } from '@/lib/progress/store';

export interface ReviewItem {
  id: string;
  label: string;
}

export function ReviewArena({
  reviewId,
  items,
}: {
  reviewId: string;
  items: readonly ReviewItem[];
}) {
  const hydrated = useProgressHydrated();
  const reviewProgress = useProgressStore((s) => s.progress.reviews[reviewId]);
  const tickReviewItem = useProgressStore((s) => s.tickReviewItem);
  const itemIds = items.map((i) => i.id);
  const complete = hydrated && Boolean(reviewProgress?.completedAt);

  return (
    <section aria-label="Review round drills" className="mt-8 surface-slab rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-chalk">Mixed Drill Checklist</h2>
        {complete ? (
          <span className="rounded-md bg-verdigris/15 px-2.5 py-1 font-mono text-xs font-semibold text-verdigris">
            +25 XP earned
          </span>
        ) : null}
      </div>

      <ol className="space-y-2.5">
        {items.map((item) => {
          const ticked = hydrated && Boolean(reviewProgress?.items[item.id]);
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={ticked}
                onClick={() => tickReviewItem(reviewId, item.id, !ticked, itemIds)}
                className={`w-full text-left flex items-start gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                  ticked
                    ? 'border-verdigris/50 bg-verdigris/10 text-chalk'
                    : 'border-seam bg-plate text-ash hover:text-chalk'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    ticked ? 'border-verdigris bg-verdigris text-anvil' : 'border-seam'
                  }`}
                >
                  {ticked ? <Check className="h-3 w-3" weight="bold" aria-hidden="true" /> : null}
                </span>
                <span>{item.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

