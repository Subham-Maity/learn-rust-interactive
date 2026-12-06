'use client';

import {
  Children,
  isValidElement,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  ArrowCounterClockwise,
  Check,
  Copy,
  Eye,
  EyeSlash,
  Lightbulb,
  Play,
  Sparkle,
  WarningCircle,
} from '@phosphor-icons/react';
import { useTopicContext } from './topic-context';
import { useProgressStore } from '@/lib/progress/store';
import { MIN_CHECKPOINT_CHARS } from '@/lib/progress/xp';
import { EditorLazy } from './editor-lazy';
import { OutputPane } from './output-pane';
import { useRunCode } from '@/lib/runner/hooks';

function extractNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractNodeText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractNodeText(node.props.children);
  }
  return '';
}

function CopyAiPromptButton({ buildPrompt }: { buildPrompt: () => string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const text = buildPrompt();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Copy a ready-made prompt with this question and your attempt to paste into any AI"
      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-temper/50 bg-slab px-3 py-1.5 font-mono text-xs text-temper hover:border-ember hover:text-chalk transition-colors"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-verdigris" weight="bold" aria-hidden="true" />
          <span className="text-verdigris">Copied AI prompt</span>
        </>
      ) : (
        <>
          <Sparkle className="h-3.5 w-3.5 text-ember" aria-hidden="true" />
          <span>Copy AI Prompt</span>
          <Copy className="h-3 w-3 opacity-70" aria-hidden="true" />
        </>
      )}
    </button>
  );
}

export function Checkpoint({ children }: { children: ReactNode }) {
  const { topicId } = useTopicContext();
  const checkpointMap = useProgressStore((s) => s.progress.topics[topicId]?.checkpoint);
  const items = Children.toArray(children).filter(isValidElement) as ReactElement<QProps>[];
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;

  return (
    <section aria-label="Checkpoint" className="my-12 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-chalk">Checkpoint</h2>
          <p className="text-sm text-ash">
            Verify understanding with multiple-choice, live Rust coding, and reflection checks.
          </p>
        </div>

        {items.length > 1 ? (
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Checkpoint questions">
            {items.map((el, idx) => {
              const qId = el.props.id;
              const isDone = Boolean(
                qId &&
                  checkpointMap?.[qId] &&
                  checkpointMap[qId].answer.trim().length >= MIN_CHECKPOINT_CHARS
              );
              const isActive = idx === activeIndex;
              return (
                <button
                  key={qId || idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={`num relative h-8 w-8 rounded-lg border font-mono text-xs font-semibold transition-colors ${
                    isActive
                      ? 'border-ember bg-ember/15 text-ember'
                      : isDone
                        ? 'border-verdigris/60 bg-verdigris/10 text-verdigris'
                        : 'border-seam bg-slab text-ash hover:text-chalk'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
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

export interface QProps {
  id: string;
  type?: 'text' | 'mcq' | 'code';
  children: ReactNode;
  sampleAnswer?: string;
  options?: readonly string[];
  correctIndex?: number;
  explain?: string;
  starterCode?: string;
  code?: string;
  goalStdout?: string;
  require?: readonly string[];
  forbid?: readonly string[];
  solution?: string;
  hint?: string;
}

export function Q(props: QProps) {
  const mode: 'text' | 'mcq' | 'code' = props.type
    ? props.type
    : props.options && props.options.length > 0
      ? 'mcq'
      : props.starterCode !== undefined || props.code !== undefined
        ? 'code'
        : 'text';

  if (mode === 'mcq') {
    return <McqQuestion {...props} />;
  }
  if (mode === 'code') {
    return <CodeQuestion {...props} />;
  }
  return <TextQuestion {...props} />;
}

function QuestionHeader({
  badge,
  isCommitted,
  children,
}: {
  badge: string;
  isCommitted: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="space-y-1.5">
        <span className="inline-block rounded bg-plate px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ash border border-seam">
          {badge}
        </span>
        <div className="text-base font-medium text-chalk leading-relaxed">{children}</div>
      </div>
      {isCommitted ? (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-verdigris/15 px-2.5 py-1 font-mono text-xs font-semibold text-verdigris">
          <Check className="h-3.5 w-3.5" weight="bold" aria-hidden="true" />
          Committed
        </span>
      ) : null}
    </div>
  );
}

function TextQuestion({ id, children, sampleAnswer, hint }: QProps) {
  const { topicId, requirements } = useTopicContext();
  const saved = useProgressStore((s) => s.progress.topics[topicId]?.checkpoint[id]);
  const commitCheckpointAnswer = useProgressStore((s) => s.commitCheckpointAnswer);

  const [answer, setAnswer] = useState(saved?.answer ?? '');
  const [showSample, setShowSample] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const isCommitted = Boolean(saved && saved.answer.trim().length >= MIN_CHECKPOINT_CHARS);
  const canCommit = answer.trim().length >= MIN_CHECKPOINT_CHARS;
  const questionText = useMemo(() => extractNodeText(children).trim(), [children]);

  function handleCommit() {
    if (!canCommit || topicId === '0.0') return;
    commitCheckpointAnswer(topicId, id, answer.trim(), requirements);
  }

  function buildPrompt() {
    const attempt = answer.trim();
    return [
      'I am learning Rust and practicing a checkpoint question.',
      `Question: ${questionText}`,
      attempt
        ? `My answer: ${attempt}`
        : 'My answer: (I have not written an answer yet - please guide me with hints first, then explain clearly.)',
      '',
      'Evaluate my answer honestly, highlight anything missing or imprecise, and give a concise explanation.',
    ].join('\n');
  }

  return (
    <div
      data-question-id={id}
      className={`surface-slab rounded-2xl p-5 sm:p-6 space-y-4 ${
        isCommitted ? 'border-verdigris/50' : ''
      }`}
    >
      <QuestionHeader badge="Honest Reflection" isCommitted={isCommitted}>
        {children}
      </QuestionHeader>

      {hint && showHint ? (
        <div className="rounded-xl border border-brass/40 bg-brass/10 px-3.5 py-2.5 text-xs text-chalk/90">
          <span className="font-mono font-semibold text-brass">Hint: </span>
          {hint}
        </div>
      ) : null}

      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        rows={3}
        aria-label="Checkpoint answer"
        placeholder="Explain in your own words (min 15 chars)..."
        className="w-full rounded-xl border border-seam bg-plate p-3 text-sm text-chalk placeholder:text-ash/60"
      />

      {sampleAnswer && showSample ? (
        <div className="rounded-xl border border-verdigris/40 bg-plate/90 p-3.5 space-y-1">
          <p className="font-mono text-[11px] uppercase tracking-wider text-verdigris">
            Predefined Reference Answer (compare honestly with yours)
          </p>
          <p className="text-sm text-chalk/95 leading-relaxed">{sampleAnswer}</p>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="num font-mono text-xs text-ash mr-1">
            {answer.trim().length}/{MIN_CHECKPOINT_CHARS} min chars
          </span>
          {hint ? (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-seam bg-plate px-2.5 py-1.5 font-mono text-xs text-ash hover:text-chalk transition-colors"
            >
              <Lightbulb className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
              <span>{showHint ? 'Hide hint' : 'Hint'}</span>
            </button>
          ) : null}
          {sampleAnswer ? (
            <button
              type="button"
              onClick={() => setShowSample((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-seam bg-plate px-2.5 py-1.5 font-mono text-xs text-ash hover:text-chalk transition-colors"
            >
              {showSample ? (
                <EyeSlash className="h-3.5 w-3.5 text-verdigris" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5 text-verdigris" aria-hidden="true" />
              )}
              <span>{showSample ? 'Hide reference answer' : 'Reference answer'}</span>
            </button>
          ) : null}
          <CopyAiPromptButton buildPrompt={buildPrompt} />
        </div>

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

function McqQuestion({ id, children, options = [], correctIndex = 0, explain, hint }: QProps) {
  const { topicId, requirements } = useTopicContext();
  const saved = useProgressStore((s) => s.progress.topics[topicId]?.checkpoint[id]);
  const commitCheckpointAnswer = useProgressStore((s) => s.commitCheckpointAnswer);

  const isCommitted = Boolean(saved && saved.answer.trim().length >= MIN_CHECKPOINT_CHARS);
  const [selected, setSelected] = useState<number | null>(isCommitted ? correctIndex : null);
  const [status, setStatus] = useState<'idle' | 'wrong' | 'correct'>(isCommitted ? 'correct' : 'idle');
  const [showHint, setShowHint] = useState(false);

  const questionText = useMemo(() => extractNodeText(children).trim(), [children]);

  function handleCheck() {
    if (selected === null) return;
    if (selected === correctIndex) {
      setStatus('correct');
      if (topicId !== '0.0') {
        const chosenText = options[correctIndex] ?? 'Correct';
        const stored = `[MCQ Verified] ${chosenText}`.slice(0, 1999);
        commitCheckpointAnswer(topicId, id, stored, requirements);
      }
    } else {
      setStatus('wrong');
    }
  }

  function buildPrompt() {
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const formattedOptions = options
      .map((opt, idx) => `${letters[idx] ?? idx + 1}) ${opt}`)
      .join('\n');
    const picked =
      selected !== null ? `${letters[selected] ?? selected + 1}) ${options[selected]}` : 'None yet';
    return [
      'I am learning Rust and answering a multiple-choice question.',
      `Question: ${questionText}`,
      'Options:',
      formattedOptions,
      `My selected choice: ${picked}`,
      '',
      'Explain clearly which option is correct and why the other options are incorrect.',
    ].join('\n');
  }

  return (
    <div
      data-question-id={id}
      className={`surface-slab rounded-2xl p-5 sm:p-6 space-y-4 ${
        isCommitted || status === 'correct' ? 'border-verdigris/50' : ''
      }`}
    >
      <QuestionHeader badge="Multiple Choice" isCommitted={isCommitted || status === 'correct'}>
        {children}
      </QuestionHeader>

      {hint && showHint ? (
        <div className="rounded-xl border border-brass/40 bg-brass/10 px-3.5 py-2.5 text-xs text-chalk/90">
          <span className="font-mono font-semibold text-brass">Hint: </span>
          {hint}
        </div>
      ) : null}

      <div className="space-y-2" role="radiogroup" aria-label={questionText || 'Multiple choice options'}>
        {options.map((option, idx) => {
          const letter = String.fromCharCode(65 + idx);
          const isPicked = selected === idx;
          const isRight = status === 'correct' && idx === correctIndex;
          const isWrongPicked = status === 'wrong' && isPicked;

          return (
            <button
              key={idx}
              type="button"
              role="radio"
              aria-checked={isPicked}
              onClick={() => {
                setSelected(idx);
                if (status === 'wrong') setStatus('idle');
              }}
              className={`w-full flex items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors ${
                isRight
                  ? 'border-verdigris bg-verdigris/15 text-chalk'
                  : isWrongPicked
                    ? 'border-oxide bg-oxide/15 text-chalk'
                    : isPicked
                      ? 'border-ember bg-ember/15 text-chalk'
                      : 'border-seam bg-plate text-ash hover:border-temper hover:text-chalk'
              }`}
            >
              <span
                className={`num mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[11px] font-bold ${
                  isRight
                    ? 'bg-verdigris text-anvil'
                    : isWrongPicked
                      ? 'bg-oxide text-anvil'
                      : isPicked
                        ? 'bg-ember text-anvil'
                        : 'bg-slab text-ash border border-seam'
                }`}
              >
                {letter}
              </span>
              <span className="leading-relaxed">{option}</span>
            </button>
          );
        })}
      </div>

      {status === 'wrong' ? (
        <div className="flex items-center gap-2 rounded-xl border border-oxide/50 bg-oxide/10 px-3.5 py-2.5 text-xs text-oxide">
          <WarningCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Not quite right. Re-read the lesson notes or copy the AI prompt to explore why.</span>
        </div>
      ) : null}

      {status === 'correct' && explain ? (
        <div className="rounded-xl border border-verdigris/40 bg-verdigris/10 px-3.5 py-2.5 text-xs text-chalk/95 leading-relaxed">
          <span className="font-mono font-semibold text-verdigris">Verified: </span>
          {explain}
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          {hint ? (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-seam bg-plate px-2.5 py-1.5 font-mono text-xs text-ash hover:text-chalk transition-colors"
            >
              <Lightbulb className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
              <span>{showHint ? 'Hide hint' : 'Hint'}</span>
            </button>
          ) : null}
          <CopyAiPromptButton buildPrompt={buildPrompt} />
        </div>

        <button
          type="button"
          disabled={selected === null}
          onClick={handleCheck}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-ember px-4 py-2 text-xs font-bold text-anvil hover:bg-ember/90 disabled:opacity-40 transition-colors"
        >
          {status === 'correct' ? 'Verified' : 'Check Answer'}
        </button>
      </div>
    </div>
  );
}

function CodeQuestion({
  id,
  children,
  starterCode,
  code: injectedCode,
  goalStdout,
  require = [],
  forbid = [],
  solution,
  hint,
}: QProps) {
  const initialCode = starterCode ?? injectedCode ?? 'fn main() {\n    println!("Hello, Rust!");\n}';
  const { topicId, requirements } = useTopicContext();
  const saved = useProgressStore((s) => s.progress.topics[topicId]?.checkpoint[id]);
  const commitCheckpointAnswer = useProgressStore((s) => s.commitCheckpointAnswer);

  const [code, setCode] = useState(initialCode);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [jumpTo, setJumpTo] = useState<{ line: number; column?: number; nonce: number } | null>(null);

  const scopedKey = `checkpoint:${topicId}:${id}`;
  const { mutate, isPending, lastResult, lastError } = useRunCode(scopedKey);

  const isCommitted = Boolean(saved && saved.answer.trim().length >= MIN_CHECKPOINT_CHARS);
  const questionText = useMemo(() => extractNodeText(children).trim(), [children]);

  const checks = useMemo(() => {
    const requireOk = require.every((token) => code.includes(token));
    const forbidOk = forbid.every((token) => !code.includes(token));
    const runOk = Boolean(lastResult?.ok);
    const stdoutOk =
      goalStdout === undefined
        ? true
        : Boolean(lastResult?.ok && lastResult.stdout.trim() === goalStdout.trim());
    return {
      requireOk,
      forbidOk,
      runOk,
      stdoutOk,
      passed: runOk && stdoutOk && requireOk && forbidOk,
    };
  }, [code, require, forbid, lastResult, goalStdout]);

  useEffect(() => {
    if (checks.passed && !isCommitted && topicId !== '0.0') {
      const payload = `[Code Verified]\n${code}`.slice(0, 1999);
      commitCheckpointAnswer(topicId, id, payload, requirements);
    }
  }, [checks.passed, isCommitted, topicId, id, code, requirements, commitCheckpointAnswer]);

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

  function buildPrompt() {
    return [
      'I am solving a live Rust coding checkpoint.',
      `Task: ${questionText}`,
      goalStdout ? `Expected stdout: ${goalStdout}` : null,
      '',
      'My current code:',
      '```rust',
      code,
      '```',
      lastResult?.stderr ? `\nCompiler/stderr output:\n${lastResult.stderr}` : null,
      '',
      'Guide me toward the right Rust solution and explain why any compiler error occurred.',
    ]
      .filter((line): line is string => line !== null)
      .join('\n');
  }

  return (
    <div
      data-question-id={id}
      className={`surface-slab rounded-2xl p-5 sm:p-6 space-y-4 ${
        isCommitted || checks.passed ? 'border-verdigris/50' : ''
      }`}
    >
      <QuestionHeader badge="Live Rust Coding" isCommitted={isCommitted || checks.passed}>
        {children}
      </QuestionHeader>

      {goalStdout !== undefined ? (
        <div className="rounded-lg border border-seam bg-plate px-3 py-2 font-mono text-xs text-ash">
          Expected stdout: <span className="text-verdigris">{goalStdout}</span>
        </div>
      ) : null}

      {hint && showHint ? (
        <div className="rounded-xl border border-brass/40 bg-brass/10 px-3.5 py-2.5 text-xs text-chalk/90">
          <span className="font-mono font-semibold text-brass">Hint: </span>
          {hint}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-seam">
        <EditorLazy
          value={code}
          onChange={setCode}
          onRun={handleRun}
          jumpTo={jumpTo}
          minHeight="160px"
          ariaLabel="Checkpoint Rust code editor"
        />
      </div>

      {lastResult || lastError ? (
        <OutputPane
          result={lastResult}
          error={lastError}
          isRunning={isPending}
          onJumpToDiagnostic={(line, column) =>
            setJumpTo((prev) => ({ line, column, nonce: (prev?.nonce ?? 0) + 1 }))
          }
        />
      ) : null}

      {lastResult?.ok && !checks.passed ? (
        <div className="flex items-center gap-2 rounded-xl border border-brass/50 bg-brass/10 px-3.5 py-2.5 text-xs text-brass">
          <WarningCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Code compiled, but verify output/constraints:
            {!checks.stdoutOk && goalStdout ? ` expected stdout "${goalStdout}".` : ''}
            {!checks.requireOk ? ` missing required syntax (${require.join(', ')}).` : ''}
            {!checks.forbidOk ? ` forbidden token used (${forbid.join(', ')}).` : ''}
          </span>
        </div>
      ) : null}

      {solution && showSolution ? (
        <div className="rounded-xl border border-verdigris/40 bg-plate p-3.5 space-y-1.5">
          <p className="font-mono text-[11px] uppercase tracking-wider text-verdigris">
            Reference Solution
          </p>
          <pre className="overflow-x-auto font-mono text-xs text-chalk/95">{solution}</pre>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCode(initialCode)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-seam bg-plate px-2.5 py-1.5 font-mono text-xs text-ash hover:text-chalk transition-colors"
          >
            <ArrowCounterClockwise className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
          {hint ? (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-seam bg-plate px-2.5 py-1.5 font-mono text-xs text-ash hover:text-chalk transition-colors"
            >
              <Lightbulb className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
              <span>{showHint ? 'Hide hint' : 'Hint'}</span>
            </button>
          ) : null}
          {solution ? (
            <button
              type="button"
              onClick={() => setShowSolution((v) => !v)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-seam bg-plate px-2.5 py-1.5 font-mono text-xs text-ash hover:text-chalk transition-colors"
            >
              {showSolution ? (
                <EyeSlash className="h-3.5 w-3.5 text-verdigris" aria-hidden="true" />
              ) : (
                <Eye className="h-3.5 w-3.5 text-verdigris" aria-hidden="true" />
              )}
              <span>{showSolution ? 'Hide solution' : 'Solution'}</span>
            </button>
          ) : null}
          <CopyAiPromptButton buildPrompt={buildPrompt} />
        </div>

        <button
          type="button"
          disabled={isPending}
          onClick={handleRun}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-ember px-4 py-2 text-xs font-bold text-anvil hover:bg-ember/90 disabled:opacity-50 transition-colors"
        >
          <Play className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
          <span>{isPending ? 'Compiling...' : 'Run & Verify'}</span>
        </button>
      </div>
    </div>
  );
}
