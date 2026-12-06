'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, ArrowCounterClockwise, Play, ShieldWarning } from '@phosphor-icons/react';
import { EditorLazy } from './editor-lazy';
import { OutputPane } from './output-pane';
import { HoldToConfirm } from './hold-to-confirm';
import { useTopicContext } from './topic-context';
import { useRunCode } from '@/lib/runner/hooks';
import { useProgressStore } from '@/lib/progress/store';
import { CopyButton } from '@/components/mdx/copy-button';

export interface CompilerFightProps {
  id: string;
  title?: string;
  code: string;
  runner?: 'playground' | 'local';
  expectedError: string;
  goalStdout?: string;
  forbid?: string[];
  require?: string[];
  goal: string;
  rule: string;
}

export function CompilerFight({
  id,
  title = 'Compiler Fight',
  code: starterCode,
  runner = 'playground',
  expectedError,
  goalStdout,
  forbid = [],
  require = [],
  goal,
  rule,
}: CompilerFightProps) {
  const reduce = useReducedMotion();
  const { topicId, requirements } = useTopicContext();
  const scopedKey = `${topicId}:${id}`;
  const savedDraft = useProgressStore((s) => s.progress.drafts[scopedKey]);
  const gameRecord = useProgressStore((s) => s.progress.topics[topicId]?.games[id]);
  const saveDraft = useProgressStore((s) => s.saveDraft);
  const recordAttempt = useProgressStore((s) => s.recordAttempt);
  const markGameDone = useProgressStore((s) => s.markGameDone);

  const [localCode, setLocalCode] = useState<string | null>(null);
  const code = localCode ?? savedDraft ?? starterCode;
  const [tool, setTool] = useState<'run' | 'clippy' | 'format'>('run');
  const [confirmReset, setConfirmReset] = useState(false);
  const [jumpTo, setJumpTo] = useState<{ line: number; column?: number; nonce: number } | null>(null);
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { mutate, isPending, lastResult, lastError } = useRunCode(scopedKey);
  const isDone = Boolean(gameRecord?.done);

  function handleCodeChange(next: string) {
    setLocalCode(next);
    if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    draftTimerRef.current = setTimeout(() => {
      saveDraft(scopedKey, next);
    }, 400);
  }

  useEffect(() => {
    return () => {
      if (draftTimerRef.current) clearTimeout(draftTimerRef.current);
    };
  }, []);

  const checks = useMemo(() => {
    const changed = code.trim() !== starterCode.trim();
    const requireOk = require.every((token) => code.includes(token));
    const forbidOk = forbid.every((token) => !code.includes(token));
    const runOk = Boolean(lastResult?.ok);
    const stdoutOk =
      goalStdout === undefined
        ? true
        : Boolean(lastResult?.ok && lastResult.stdout.trim() === goalStdout.trim());

    return {
      changed,
      requireOk,
      forbidOk,
      runOk,
      stdoutOk,
      allPassed: changed && requireOk && forbidOk && runOk && stdoutOk,
    };
  }, [code, starterCode, require, forbid, lastResult, goalStdout]);

  useEffect(() => {
    if (checks.allPassed && !isDone && topicId !== '0.0') {
      markGameDone(topicId, id, requirements);
    }
  }, [checks.allPassed, isDone, topicId, id, requirements, markGameDone]);

  function handleRun() {
    if (topicId !== '0.0') {
      recordAttempt(topicId, id);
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
        tool,
      },
      {
        onSuccess(res) {
          if (tool === 'format' && res.ok && res.stdout) {
            handleCodeChange(res.stdout);
          }
        },
      }
    );
  }

  function handleReset() {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setConfirmReset(false);
    handleCodeChange(starterCode);
  }

  return (
    <section
      aria-label={title}
      data-game-id={id}
      className={`my-10 rounded-2xl border p-5 sm:p-6 transition-colors ${
        isDone ? 'border-verdigris/70 bg-plate' : 'border-seam bg-plate'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-seam pb-4">
        <div className="flex items-center gap-3">
          <span className="font-display text-lg font-bold text-chalk">{title}</span>
          {isDone ? (
            <motion.span
              initial={reduce ? false : { scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="inline-flex items-center gap-1.5 rounded-md border border-verdigris/60 bg-verdigris/15 px-2.5 py-1 font-mono text-xs font-semibold text-verdigris"
            >
              <Check className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
              Fixed
            </motion.span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-oxide/50 bg-oxide/10 px-2.5 py-1 font-mono text-xs font-semibold text-oxide">
              <ShieldWarning className="h-3.5 w-3.5" aria-hidden="true" />
              Expected: {expectedError}
            </span>
          )}
        </div>

        {runner === 'playground' ? (
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor={`tool-${id}`}>
              Cargo tool
            </label>
            <select
              id={`tool-${id}`}
              value={tool}
              onChange={(e) => setTool(e.target.value as 'run' | 'clippy' | 'format')}
              className="rounded-lg border border-seam bg-slab px-2.5 py-1.5 font-mono text-xs text-chalk"
            >
              <option value="run">Run</option>
              <option value="clippy">Clippy</option>
              <option value="format">Format</option>
            </select>

            <button
              type="button"
              onClick={handleReset}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs transition-colors ${
                confirmReset
                  ? 'border-oxide bg-oxide/15 text-oxide'
                  : 'border-seam bg-slab text-ash hover:text-chalk'
              }`}
            >
              <ArrowCounterClockwise className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{confirmReset ? 'Confirm reset' : 'Reset'}</span>
            </button>

            <button
              type="button"
              onClick={handleRun}
              disabled={isPending}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-ember px-4 py-1.5 font-display text-xs font-bold text-anvil hover:bg-ember/90 disabled:opacity-60 transition-colors"
            >
              <Play className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
              <span>{isPending ? 'Running…' : 'Run'}</span>
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[280px_1fr]">
        <div className="space-y-4">
          <div className="rounded-xl border border-seam bg-slab p-4 space-y-2.5 text-sm">
            <div>
              <p className="font-mono text-xs text-ash">Goal</p>
              <p className="mt-0.5 text-chalk">{goal}</p>
            </div>
            <div>
              <p className="font-mono text-xs text-ash">Rule</p>
              <p className="mt-0.5 text-chalk">{rule}</p>
            </div>
          </div>

          <ul className="space-y-2 text-xs font-mono" aria-label="Verification checks">
            <CheckRow ok={checks.changed} label="Code modified from starter" />
            {require.map((tok) => (
              <CheckRow key={`req-${tok}`} ok={code.includes(tok)} label={`Includes \`${tok}\``} />
            ))}
            {forbid.map((tok) => (
              <CheckRow key={`forb-${tok}`} ok={!code.includes(tok)} label={`Avoids \`${tok}\``} />
            ))}
            {runner === 'playground' ? (
              <CheckRow ok={checks.runOk} label="Compiles with exit 0" />
            ) : null}
            {goalStdout !== undefined ? (
              <CheckRow ok={checks.stdoutOk} label={`Outputs "${goalStdout}"`} />
            ) : null}
          </ul>
        </div>

        <div className="space-y-4 min-w-0">
          {runner === 'local' ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-seam bg-slab p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs text-ash">Local starter snippet</span>
                  <CopyButton text={starterCode} />
                </div>
                <pre className="overflow-x-auto font-mono text-sm text-chalk">{starterCode}</pre>
              </div>
              <HoldToConfirm
                label="Hold to confirm local fix"
                confirmedLabel="Verified locally"
                confirmed={isDone}
                variant="verdigris"
                onConfirm={() => {
                  if (topicId !== '0.0') markGameDone(topicId, id, requirements);
                }}
              />
            </div>
          ) : (
            <>
              <EditorLazy
                value={code}
                onChange={handleCodeChange}
                onRun={handleRun}
                jumpTo={jumpTo}
                ariaLabel={`${title} code editor`}
              />
              <OutputPane
                result={lastResult}
                error={lastError}
                isRunning={isPending}
                onJumpToDiagnostic={(line, column) =>
                  setJumpTo({ line, column, nonce: Date.now() })
                }
              />
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function CheckRow({ ok, label }: { ok: boolean; label: string }) {
  return (
    <li
      className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${
        ok
          ? 'border-verdigris/40 bg-verdigris/10 text-verdigris'
          : 'border-seam bg-slab text-ash'
      }`}
    >
      <Check className={`h-3.5 w-3.5 shrink-0 ${ok ? 'opacity-100' : 'opacity-30'}`} weight="bold" aria-hidden="true" />
      <span>{label}</span>
    </li>
  );
}
