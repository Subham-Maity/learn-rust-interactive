'use client';

import { useState } from 'react';
import { Check, TerminalWindow } from '@phosphor-icons/react';
import { CopyButton } from '@/components/mdx/copy-button';
import { HoldToConfirm } from './hold-to-confirm';
import { useTopicContext } from './topic-context';
import { useProgressStore } from '@/lib/progress/store';

export interface BuildItCommand {
  cmd: string;
  expect: string;
}

export interface BuildItProps {
  id: string;
  title?: string;
  starter?: string;
  code?: string;
  runner?: 'playground' | 'local';
  commands: BuildItCommand[];
  winCondition: string;
}

export function BuildIt({
  id,
  title = 'Build It',
  starter,
  code,
  commands = [],
  winCondition,
}: BuildItProps) {
  const { topicId, requirements } = useTopicContext();
  const isDone = useProgressStore((s) => Boolean(s.progress.topics[topicId]?.games[id]?.done));
  const markGameDone = useProgressStore((s) => s.markGameDone);
  const [attested, setAttested] = useState<Record<number, boolean>>({});

  const effectiveCommands: BuildItCommand[] =
    commands.length > 0
      ? commands
      : [{ cmd: 'cargo run --quiet', expect: winCondition }];

  function handleCommandConfirm(idx: number) {
    const next = { ...attested, [idx]: true };
    setAttested(next);
    const allConfirmed = effectiveCommands.every((_, i) => next[i] === true);
    if (allConfirmed && topicId !== '0.0') {
      markGameDone(topicId, id, requirements);
    }
  }

  return (
    <section
      aria-label={title}
      data-game-id={id}
      className={`my-10 rounded-2xl border p-5 sm:p-6 ${
        isDone ? 'border-verdigris/70 bg-plate' : 'border-seam bg-plate'
      }`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-seam pb-4">
        <div className="flex items-center gap-2.5">
          <TerminalWindow className="h-5 w-5 text-ember" aria-hidden="true" />
          <span className="font-display text-lg font-bold text-chalk">{title}</span>
        </div>
        {isDone ? (
          <span className="inline-flex items-center gap-1 rounded-md border border-verdigris/60 bg-verdigris/15 px-2.5 py-1 font-mono text-xs font-semibold text-verdigris">
            <Check className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
            Attested
          </span>
        ) : (
          <span className="font-mono text-xs text-ash">Local terminal task</span>
        )}
      </div>

      <p className="mt-4 text-sm text-chalk leading-relaxed">
        <span className="font-mono text-xs text-ember mr-2">Win condition:</span>
        {winCondition}
      </p>

      {starter || code ? (
        <pre className="mt-4 overflow-x-auto rounded-xl border border-seam bg-slab p-4 font-mono text-sm text-ash">
          {starter || code}
        </pre>
      ) : null}

      <ol className="mt-5 space-y-3">
        {effectiveCommands.map((item, idx) => {
          const confirmed = isDone || Boolean(attested[idx]);
          return (
            <li
              key={`${item.cmd}-${idx}`}
              className="rounded-xl border border-seam bg-slab p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <code className="font-mono text-sm text-chalk">{item.cmd}</code>
                <CopyButton text={item.cmd} label={`Copy ${item.cmd}`} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-seam/70 pt-3">
                <span className="text-xs text-ash">Expect: {item.expect}</span>
                <HoldToConfirm
                  label="Hold to confirm"
                  confirmedLabel="Done"
                  confirmed={confirmed}
                  variant="verdigris"
                  onConfirm={() => handleCommandConfirm(idx)}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
