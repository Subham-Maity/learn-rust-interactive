'use client';

import { useEffect, useState } from 'react';
import { Play, ShareNetwork, Check } from '@phosphor-icons/react';
import { EditorLazy } from '@/components/engine/editor-lazy';
import { OutputPane } from '@/components/engine/output-pane';
import { useRunCode } from '@/lib/runner/hooks';

const DEFAULT_CODE = `fn main() {
    let message = String::from("Welcome to Rust Mastery");
    println!("{}", message);
}
`;

export default function PlaygroundPage() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [edition, setEdition] = useState<'2024' | '2021'>('2024');
  const [tool, setTool] = useState<'run' | 'clippy' | 'format'>('run');
  const [tests, setTests] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [jumpTo, setJumpTo] = useState<{ line: number; column?: number; nonce: number } | null>(null);

  const { mutate, isPending, lastResult, lastError } = useRunCode('playground-main');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash;
    if (hash.startsWith('#code=')) {
      queueMicrotask(() => {
        try {
          const decoded = decodeURIComponent(escape(atob(hash.slice('#code='.length))));
          if (decoded) setCode(decoded);
        } catch {
          // ignore invalid hash
        }
      });
    }
  }, []);

  function handleRun() {
    mutate(
      {
        code,
        channel: 'stable',
        edition,
        mode: 'debug',
        crateType: 'bin',
        tests,
        backtrace: false,
        tool,
      },
      {
        onSuccess(res) {
          if (tool === 'format' && res.ok && res.stdout) {
            setCode(res.stdout);
          }
        },
      }
    );
  }

  async function handleShare() {
    const encoded = btoa(unescape(encodeURIComponent(code)));
    const url = `${window.location.origin}/playground#code=${encoded}`;
    window.history.replaceState(null, '', `#code=${encoded}`);
    try {
      await navigator.clipboard.writeText(url);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 1800);
    } catch {
      // ignore
    }
  }

  return (
    <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-seam pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-chalk">Rust Playground</h1>
          <p className="font-mono text-xs text-ash">
            Stable channel · Shareable via #code= URL hash · No XP awarded
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Rust edition"
            value={edition}
            onChange={(e) => setEdition(e.target.value as '2024' | '2021')}
            className="rounded-lg border border-seam bg-slab px-2.5 py-1.5 font-mono text-xs text-chalk"
          >
            <option value="2024">Edition 2024</option>
            <option value="2021">Edition 2021</option>
          </select>

          <select
            aria-label="Cargo tool"
            value={tool}
            onChange={(e) => setTool(e.target.value as 'run' | 'clippy' | 'format')}
            className="rounded-lg border border-seam bg-slab px-2.5 py-1.5 font-mono text-xs text-chalk"
          >
            <option value="run">Run</option>
            <option value="clippy">Clippy</option>
            <option value="format">Format</option>
          </select>

          <label className="inline-flex items-center gap-1.5 rounded-lg border border-seam bg-slab px-2.5 py-1.5 font-mono text-xs text-ash">
            <input
              type="checkbox"
              checked={tests}
              onChange={(e) => setTests(e.target.checked)}
              className="accent-ember"
            />
            <span>Tests</span>
          </label>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-seam bg-slab px-3 py-1.5 font-mono text-xs text-chalk hover:border-temper"
          >
            {copiedShare ? (
              <>
                <Check className="h-3.5 w-3.5 text-verdigris" weight="bold" aria-hidden="true" />
                <span className="text-verdigris">Link copied</span>
              </>
            ) : (
              <>
                <ShareNetwork className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Share</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRun}
            disabled={isPending}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-ember px-5 py-1.5 font-display text-xs font-bold text-anvil hover:bg-ember/90 disabled:opacity-60"
          >
            <Play className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
            <span>{isPending ? 'Running…' : 'Run'}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <EditorLazy
          value={code}
          onChange={setCode}
          onRun={handleRun}
          jumpTo={jumpTo}
          minHeight="460px"
          ariaLabel="Playground Rust editor"
        />
        <OutputPane
          result={lastResult}
          error={lastError}
          isRunning={isPending}
          onJumpToDiagnostic={(line, column) =>
            setJumpTo({ line, column, nonce: Date.now() })
          }
        />
      </div>
    </main>
  );
}

