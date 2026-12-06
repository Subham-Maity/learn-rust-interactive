'use client';

import { Children, isValidElement, useState, type ReactNode } from 'react';
import { Check } from '@phosphor-icons/react';
import { useTopicContext } from './topic-context';
import { useProgressStore } from '@/lib/progress/store';
import { MIN_CHECKPOINT_CHARS } from '@/lib/progress/xp';

export function Checkpoint({ children }: { children: ReactNode }) {
  const items = Children.toArray(children).filter(isValidElement);
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;

  return (
    <section aria-label="Checkpoint" className="my-12 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-chalk">Checkpoint</h2>
          <p className="text-sm text-ash">
            Honor-system check - write at least {MIN_CHECKPOINT_CHARS} characters per question.
          </p>
        </div>

        {items.length > 1 ? (
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Checkpoint questions">
            {items.map((_, idx) => (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                onClick={() => setActiveIndex(idx)}
                className={`num h-8 w-8 rounded-lg border font-mono text-xs font-semibold transition-colors ${
                  idx === activeIndex
                    ? 'border-ember bg-ember/15 text-ember'
                    : 'border-seam bg-slab text-ash hover:text-chalk'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div>{items[activeIndex]}</div>

      {items.length > 1 ? (
        <div className="flex justify-between text-xs font-mono">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            className="text-ash hover:text-chalk disabled:opacity-40"
          >
            ← Previous question
          </button>
          <button
            type="button"
            disabled={activeIndex === items.length - 1}
            onClick={() => setActiveIndex((i) => Math.min(items.length - 1, i + 1))}
            className="text-temper hover:text-chalk disabled:opacity-40"
          >
            Next question →
          </button>
        </div>
      ) : null}
    </section>
  );
}

export function Q({ id, children }: { id: string; children: ReactNode }) {
  const { topicId, requirements } = useTopicContext();
  const saved = useProgressStore((s) => s.progress.topics[topicId]?.checkpoint[id]);
  const commitCheckpointAnswer = useProgressStore((s) => s.commitCheckpointAnswer);

  const [answer, setAnswer] = useState(saved?.answer ?? '');
  const isCommitted = Boolean(saved && saved.answer.trim().length >= MIN_CHECKPOINT_CHARS);
  const canCommit = answer.trim().length >= MIN_CHECKPOINT_CHARS;

  function handleCommit() {
    if (!canCommit || topicId === '0.0') return;
    commitCheckpointAnswer(topicId, id, answer.trim(), requirements);
  }

  return (
    <div
      data-question-id={id}
      className={`surface-slab rounded-2xl p-5 sm:p-6 space-y-4 ${
        isCommitted ? 'border-verdigris/50' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="text-base font-medium text-chalk leading-relaxed">{children}</div>
        {isCommitted ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-verdigris/15 px-2.5 py-1 font-mono text-xs font-semibold text-verdigris">
            <Check className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
            Committed
          </span>
        ) : null}
      </div>

      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        rows={3}
        aria-label="Checkpoint answer"
        placeholder="Explain in your own words…"
        className="w-full rounded-xl border border-seam bg-plate p-3 text-sm text-chalk placeholder:text-ash/60"
      />

      <div className="flex items-center justify-between gap-3">
        <span className="num font-mono text-xs text-ash">
          {answer.trim().length}/{MIN_CHECKPOINT_CHARS} min chars
        </span>
        <button
          type="button"
          disabled={!canCommit}
          onClick={handleCommit}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-ember px-4 py-2 text-xs font-bold text-anvil hover:bg-ember/90 disabled:opacity-40 transition-colors"
        >
          {isCommitted ? 'Update answer' : 'Commit answer'}
        </button>
      </div>
    </div>
  );
}
