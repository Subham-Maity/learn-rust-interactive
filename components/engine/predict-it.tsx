'use client';

import { useState } from 'react';
import { Lock, Play, Check, Warning } from '@phosphor-icons/react';
import { OutputPane } from './output-pane';
import { useTopicContext } from './topic-context';
import { useRunCode } from '@/lib/runner/hooks';
import { useProgressStore } from '@/lib/progress/store';
import type { PredictRecord } from '@/lib/progress/schema';
import { CodeStaticClient } from '@/components/mdx/code-static-client';

export interface PredictItProps {
  id: string;
  title?: string;
  code: string;
  runner?: 'playground' | 'local';
  expectStdout?: string;
  expectNote?: string;
}

const MIN_PREDICTION_CHARS = 10;
const MIN_RESET_RULE_CHARS = 20;

export function PredictIt({
  id,
  title = 'Predict It',
  code,
  runner = 'playground',
  expectStdout,
  expectNote,
}: PredictItProps) {
  const { topicId, requirements } = useTopicContext();
  const record = useProgressStore(
    (s) => s.progress.topics[topicId]?.games[id] as PredictRecord | undefined
  );
  const lockPrediction = useProgressStore((s) => s.lockPrediction);
  const commitResetNote = useProgressStore((s) => s.commitResetNote);
  const markGameDone = useProgressStore((s) => s.markGameDone);
  const recordAttempt = useProgressStore((s) => s.recordAttempt);

  const [draftPrediction, setDraftPrediction] = useState(record?.prediction ?? '');
  const [resetNoteDraft, setResetNoteDraft] = useState(record?.resetNote ?? '');
  const [revealed, setRevealed] = useState(Boolean(record?.done));

  const { mutate, isPending, lastResult, lastError } = useRunCode(`${topicId}:${id}`);

  const isLocked = Boolean(record?.lockedAt);
  const lockedPrediction = record?.prediction ?? draftPrediction;
  const isDone = Boolean(record?.done);

  const actualOutput =
    runner === 'local'
      ? expectStdout ?? expectNote ?? ''
      : lastResult
      ? lastResult.ok
        ? lastResult.stdout.trimEnd()
        : lastResult.stderr.trimEnd()
      : '';

  const predictionLines = lockedPrediction.trim().split(/\r?\n/);
  const actualLines = actualOutput.trim().split(/\r?\n/);

  const exactMatch =
    revealed &&
    actualOutput.length > 0 &&
    predictionLines.length === actualLines.length &&
    predictionLines.every((line, idx) => line === actualLines[idx]);

  const needsResetRule = revealed && !exactMatch && !isDone;

  function handleLock() {
    if (draftPrediction.trim().length < MIN_PREDICTION_CHARS) return;
    if (topicId !== '0.0') {
      lockPrediction(topicId, id, draftPrediction.trim());
    }
  }

  function handleReveal() {
    if (topicId !== '0.0') recordAttempt(topicId, id);

    if (runner === 'local') {
      setRevealed(true);
      const localActual = (expectStdout ?? expectNote ?? '').trim();
      const matches = localActual.length > 0 && lockedPrediction.trim() === localActual;
      if (matches && topicId !== '0.0') {
        markGameDone(topicId, id, requirements);
      }
      return;
    }

    mutate(
      {
        code,
        channel: 'stable',
        edition: '2024',
        mode: 'debug',
        crateType: 'bin',
        tests: false,
        backtrace: false,
        tool: 'run',
      },
      {
        onSuccess(res) {
          setRevealed(true);
          const out = (res.ok ? res.stdout : res.stderr).trim();
          const pLines = lockedPrediction.trim().split(/\r?\n/);
          const aLines = out.split(/\r?\n/);
          const matches = pLines.length === aLines.length && pLines.every((l, i) => l === aLines[i]);
          if (matches && topicId !== '0.0') {
            markGameDone(topicId, id, requirements);
          }
        },
      }
    );
  }

  function handleCommitResetRule() {
    if (resetNoteDraft.trim().length < MIN_RESET_RULE_CHARS) return;
    if (topicId !== '0.0') {
      commitResetNote(topicId, id, resetNoteDraft.trim());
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
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-bold text-chalk">{title}</span>
          {isDone ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-verdigris/60 bg-verdigris/15 px-2.5 py-1 font-mono text-xs font-semibold text-verdigris">
              <Check className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
              Completed
            </span>
          ) : isLocked ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-temper/50 bg-temper/10 px-2.5 py-1 font-mono text-xs font-semibold text-temper">
              <Lock className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
              Prediction locked
            </span>
          ) : null}
        </div>
      </div>

      <div className="mt-5 space-y-5">
        <CodeStaticClient code={code} />

        {!isLocked ? (
          <div className="space-y-3 rounded-xl border border-seam bg-slab p-4">
            <label htmlFor={`predict-${id}`} className="block text-sm font-medium text-chalk">
              Phase 1 - Write what you predict this outputs (or how it fails):
            </label>
            <textarea
              id={`predict-${id}`}
              value={draftPrediction}
              onChange={(e) => setDraftPrediction(e.target.value)}
              rows={3}
              placeholder="I predict this prints…"
              className="w-full rounded-lg border border-seam bg-plate p-3 font-mono text-sm text-chalk placeholder:text-ash/60"
            />
            <div className="flex items-center justify-between gap-3">
              <span className="font-mono text-xs text-ash">
                {draftPrediction.trim().length}/{MIN_PREDICTION_CHARS} min chars
              </span>
              <button
                type="button"
                disabled={draftPrediction.trim().length < MIN_PREDICTION_CHARS}
                onClick={handleLock}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-ember px-4 py-2 text-xs font-bold text-anvil hover:bg-ember/90 disabled:opacity-40 transition-colors"
              >
                <Lock className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
                <span>Lock prediction</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-seam bg-slab p-4">
                <p className="font-mono text-xs text-ash mb-2">Your locked prediction</p>
                <div className="space-y-1 font-mono text-sm">
                  {predictionLines.map((line, idx) => {
                    const matched = revealed && actualLines[idx] === line;
                    const differed = revealed && actualLines[idx] !== line;
                    return (
                      <div
                        key={idx}
                        className={`rounded px-2 py-0.5 ${
                          matched
                            ? 'bg-verdigris/15 text-verdigris'
                            : differed
                            ? 'bg-oxide/15 text-oxide'
                            : 'text-chalk'
                        }`}
                      >
                        {line || ' '}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-xl border border-seam bg-slab p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-mono text-xs text-ash">Actual result</p>
                  {!revealed ? (
                    <button
                      type="button"
                      onClick={handleReveal}
                      disabled={isPending}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-ember px-3 py-1.5 text-xs font-bold text-anvil hover:bg-ember/90 disabled:opacity-60"
                    >
                      <Play className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
                      <span>{isPending ? 'Running…' : 'Run & reveal'}</span>
                    </button>
                  ) : null}
                </div>

                {revealed ? (
                  runner === 'local' ? (
                    <pre className="font-mono text-sm text-chalk whitespace-pre-wrap">
                      {actualOutput}
                    </pre>
                  ) : (
                    <OutputPane result={lastResult} error={lastError} isRunning={isPending} />
                  )
                ) : (
                  <p className="text-sm text-ash">Click Run & reveal to compare.</p>
                )}
              </div>
            </div>

            {needsResetRule ? (
              <div className="rounded-xl border border-brass/50 bg-slab p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-brass">
                  <Warning className="h-4 w-4" aria-hidden="true" />
                  <span>Reset Rule: your guess differed - write one sentence explaining why</span>
                </div>
                <textarea
                  value={resetNoteDraft}
                  onChange={(e) => setResetNoteDraft(e.target.value)}
                  rows={2}
                  placeholder="The actual output differed because…"
                  className="w-full rounded-lg border border-seam bg-plate p-3 text-sm text-chalk placeholder:text-ash/60"
                />
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-ash">
                    {resetNoteDraft.trim().length}/{MIN_RESET_RULE_CHARS} min chars
                  </span>
                  <button
                    type="button"
                    disabled={resetNoteDraft.trim().length < MIN_RESET_RULE_CHARS}
                    onClick={handleCommitResetRule}
                    className="rounded-lg bg-verdigris px-4 py-2 text-xs font-bold text-anvil hover:bg-verdigris/90 disabled:opacity-40"
                  >
                    Save Reset Rule
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
