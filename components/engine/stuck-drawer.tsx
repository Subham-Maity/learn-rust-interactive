'use client';

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Lifebuoy, Check, Copy, Play, Pause, ArrowCounterClockwise } from '@phosphor-icons/react';

const STUCK_STEPS = [
  'Read the full compiler error from top to bottom, noting the error code and exact line first.',
  'Minimize the failing code to the smallest snippet that still produces the error.',
  'State your prediction of what will fix the error before making edits.',
  'Work on your own hypotheses for 15 minutes before asking a mentor.',
  'When asking for help, provide the minimal snippet, the exact error text, and your prediction.',
] as const;

export const TIMER_SECONDS = 15 * 60;

interface StuckTimerState {
  open: boolean;
  running: boolean;
  secondsLeft: number;
  setOpen: (open: boolean) => void;
  toggleRunning: () => void;
  resetTimer: () => void;
  tick: () => void;
}

export const useStuckTimerStore = create<StuckTimerState>()((set) => ({
  open: false,
  running: false,
  secondsLeft: TIMER_SECONDS,
  setOpen(open) {
    set((s) => ({ open, running: open ? true : s.running }));
  },
  toggleRunning() {
    set((s) => ({ running: !s.running }));
  },
  resetTimer() {
    set({ secondsLeft: TIMER_SECONDS, running: true });
  },
  tick() {
    set((s) => {
      if (!s.running || s.secondsLeft <= 0) return s;
      const next = s.secondsLeft - 1;
      return { secondsLeft: next, running: next > 0 };
    });
  },
}));

export function StuckDrawer() {
  const open = useStuckTimerStore((s) => s.open);
  const running = useStuckTimerStore((s) => s.running);
  const secondsLeft = useStuckTimerStore((s) => s.secondsLeft);
  const setOpen = useStuckTimerStore((s) => s.setOpen);
  const toggleRunning = useStuckTimerStore((s) => s.toggleRunning);
  const resetTimer = useStuckTimerStore((s) => s.resetTimer);
  const tick = useStuckTimerStore((s) => s.tick);

  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [snippet, setSnippet] = useState('');
  const [errorText, setErrorText] = useState('');
  const [prediction, setPrediction] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      tick();
    }, 1000);
    return () => clearInterval(id);
  }, [running, tick]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const formattedTemplate = `**Minimal snippet:**\n\`\`\`rust\n${snippet || '// paste minimal code'}\n\`\`\`\n\n**Exact error:**\n\`\`\`\n${errorText || '// paste full compiler error'}\n\`\`\`\n\n**My prediction:**\n${prediction || '(what I expected to fix it)'}`;

  async function copyTemplate() {
    try {
      await navigator.clipboard.writeText(formattedTemplate);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-md border border-seam bg-slab px-2.5 py-1 text-xs font-medium text-chalk hover:border-temper transition-colors"
        >
          <Lifebuoy className="h-4 w-4 text-temper" aria-hidden="true" />
          <span>Stuck?</span>
        </button>
      </SheetTrigger>
      <SheetContent className="surface-float w-full sm:max-w-md overflow-y-auto p-0 text-chalk">
        <SheetHeader className="border-b border-seam px-6 py-5">
          <SheetTitle className="font-display text-xl font-bold text-chalk">
            Stuck Protocol
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-6 px-6 py-6">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-seam bg-slab px-4 py-3.5">
            <div>
              <p className="text-xs font-mono text-ash">15-minute hypothesis timer</p>
              <p className="num mt-0.5 font-mono text-2xl font-bold text-ember">
                {mins}:{secs}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleRunning}
                aria-label={running ? 'Pause timer' : 'Start timer'}
                className="inline-flex items-center gap-1.5 rounded-lg border border-seam bg-plate px-3 py-1.5 text-xs font-mono text-chalk hover:border-temper transition-colors"
              >
                {running ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-ember" weight="fill" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-verdigris" weight="fill" aria-hidden="true" />
                    <span>Start</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={resetTimer}
                aria-label="Reset timer"
                className="inline-flex items-center gap-1 rounded-lg border border-seam bg-plate px-2.5 py-1.5 text-xs font-mono text-ash hover:text-chalk transition-colors"
              >
                <ArrowCounterClockwise className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <ol className="space-y-2.5">
            {STUCK_STEPS.map((step, i) => {
              const isDone = Boolean(checked[i]);
              return (
                <li key={step}>
                  <button
                    type="button"
                    onClick={() => setChecked((c) => ({ ...c, [i]: !c[i] }))}
                    className={`w-full text-left flex items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors ${
                      isDone
                        ? 'border-verdigris/50 bg-verdigris/10 text-chalk'
                        : 'border-seam bg-slab text-ash hover:text-chalk'
                    }`}
                  >
                    <span className="num font-mono text-xs font-bold text-ember mt-0.5">
                      {i + 1}.
                    </span>
                    <span className="flex-1 leading-relaxed">{step}</span>
                    {isDone ? (
                      <Check className="h-4 w-4 text-verdigris shrink-0 mt-0.5" weight="bold" aria-hidden="true" />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="space-y-3 border-t border-seam pt-5">
            <p className="font-display text-sm font-semibold text-chalk">
              Step 5: Help-request template
            </p>
            <textarea
              value={snippet}
              onChange={(e) => setSnippet(e.target.value)}
              placeholder="Minimal snippet…"
              rows={3}
              className="w-full rounded-lg border border-seam bg-plate p-3 font-mono text-xs text-chalk placeholder:text-ash/60"
            />
            <textarea
              value={errorText}
              onChange={(e) => setErrorText(e.target.value)}
              placeholder="Exact compiler error…"
              rows={2}
              className="w-full rounded-lg border border-seam bg-plate p-3 font-mono text-xs text-chalk placeholder:text-ash/60"
            />
            <textarea
              value={prediction}
              onChange={(e) => setPrediction(e.target.value)}
              placeholder="Your prediction…"
              rows={2}
              className="w-full rounded-lg border border-seam bg-plate p-3 text-xs text-chalk placeholder:text-ash/60"
            />
            <button
              type="button"
              onClick={copyTemplate}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-ember px-4 py-2.5 text-sm font-semibold text-anvil hover:bg-ember/90 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" weight="bold" aria-hidden="true" />
                  <span>Copied help request</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy help request</span>
                </>
              )}
            </button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
