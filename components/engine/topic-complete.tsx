'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { CheckCircle } from '@phosphor-icons/react';
import { useProgressStore, useProgressHydrated } from '@/lib/progress/store';
import { MIN_CHECKPOINT_CHARS } from '@/lib/progress/xp';
import { QuenchRing } from './quench-ring';
import { Button } from '@/components/ui/button';

export function TopicComplete({
  topicId,
  gameIds,
  questionIds,
  nextHref,
  nextLabel,
}: {
  topicId: string;
  gameIds: readonly string[];
  questionIds: readonly string[];
  nextHref?: string;
  nextLabel?: string;
}) {
  const hydrated = useProgressHydrated();
  const topicProgress = useProgressStore((s) => s.progress.topics[topicId]);
  const lastEvent = useProgressStore((s) => s.lastEvent);
  const clearLastEvent = useProgressStore((s) => s.clearLastEvent);
  const playQuench = Boolean(lastEvent && lastEvent.type === 'topic-complete' && lastEvent.id === topicId);

  useEffect(() => {
    if (playQuench) {
      const t = setTimeout(() => {
        clearLastEvent();
      }, 900);
      return () => clearTimeout(t);
    }
  }, [playQuench, clearLastEvent]);

  const missingGames = gameIds.filter((gid) => !topicProgress?.games[gid]?.done);
  const missingQuestions = questionIds.filter((qid) => {
    const ans = topicProgress?.checkpoint[qid]?.answer ?? '';
    return ans.trim().length < MIN_CHECKPOINT_CHARS;
  });

  const isComplete = Boolean(topicProgress?.completedAt);

  if (!hydrated) {
    return (
      <div className="my-10 rounded-2xl border border-seam bg-slab p-6 text-sm text-ash">
        Checking local progress…
      </div>
    );
  }

  return (
    <section
      aria-label="Topic completion"
      className={`relative my-10 rounded-2xl border p-6 transition-colors ${
        isComplete ? 'quenched bg-slab' : 'border-seam bg-slab'
      }`}
    >
      <QuenchRing play={playQuench} />

      {isComplete ? (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-7 w-7 text-verdigris shrink-0" weight="fill" aria-hidden="true" />
            <div>
              <p className="font-display text-lg font-bold text-chalk">
                Topic {topicId} quenched
              </p>
              <p className="num font-mono text-xs text-verdigris">+10 XP earned</p>
            </div>
          </div>

          {nextHref && nextLabel ? (
            <Button asChild className="bg-ember text-anvil hover:bg-ember/90 font-semibold">
              <Link href={nextHref}>{nextLabel}</Link>
            </Button>
          ) : null}
        </div>
      ) : (
        <div>
          <p className="font-display text-base font-semibold text-chalk">
            Remaining to earn +10 XP
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 font-mono text-xs text-ash">
            {missingGames.map((gid) => (
              <li key={gid}>Complete game: {gid}</li>
            ))}
            {missingQuestions.map((qid) => (
              <li key={qid}>Answer checkpoint question: {qid}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

