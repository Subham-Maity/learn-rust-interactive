'use client';

import { useState } from 'react';
import { Play } from '@phosphor-icons/react';
import { EditorLazy } from './editor-lazy';
import { OutputPane } from './output-pane';
import { useRunCode } from '@/lib/runner/hooks';

export interface RunnableCodeProps {
  id: string;
  title?: string;
  code: string;
  runner?: 'playground' | 'local';
}

export function RunnableCode({ id, title = 'Try it', code: starterCode }: RunnableCodeProps) {
  const [code, setCode] = useState(starterCode);
  const { mutate, isPending, lastResult, lastError } = useRunCode(id);

  function handleRun() {
    mutate({
      code,
      channel: 'stable',
      edition: '2024',
      mode: 'debug',
      crateType: 'bin',
      tests: false,
      backtrace: false,
      tool: 'run',
    });
  }

  return (
    <section
      aria-label={title}
      data-game-id={id}
      className="my-8 rounded-2xl border border-seam bg-plate p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <span className="font-display text-base font-bold text-chalk">{title}</span>
        <button
          type="button"
          onClick={handleRun}
          disabled={isPending}
          className="inline-flex items-center gap-1.5 rounded-lg bg-ember px-3.5 py-1.5 text-xs font-bold text-anvil hover:bg-ember/90 disabled:opacity-60"
        >
          <Play className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
          <span>{isPending ? 'Running…' : 'Run'}</span>
        </button>
      </div>
      <EditorLazy value={code} onChange={setCode} onRun={handleRun} minHeight="140px" />
      <OutputPane result={lastResult} error={lastError} isRunning={isPending} />
    </section>
  );
}
