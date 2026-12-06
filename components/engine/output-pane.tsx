'use client';

import type { DiagnosticData, RunResultData, RunnerClientError } from '@/lib/runner/types';
import { CheckCircle, Clock, WarningCircle, WifiSlash } from '@phosphor-icons/react';

interface OutputPaneProps {
  result?: RunResultData;
  error?: RunnerClientError;
  isRunning?: boolean;
  onJumpToDiagnostic?: (line: number, column?: number) => void;
}

export function OutputPane({
  result,
  error,
  isRunning = false,
  onJumpToDiagnostic,
}: OutputPaneProps) {
  if (isRunning) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="surface-plate rounded-xl p-4 font-mono text-sm text-ash"
      >
        Compiling and running on stable Rust…
      </div>
    );
  }

  if (error) {
    const icon =
      error.kind === 'offline' ? (
        <WifiSlash className="h-4 w-4 text-oxide shrink-0" aria-hidden="true" />
      ) : error.kind === 'timeout' || error.kind === 'rate-limited' ? (
        <Clock className="h-4 w-4 text-brass shrink-0" aria-hidden="true" />
      ) : (
        <WarningCircle className="h-4 w-4 text-oxide shrink-0" aria-hidden="true" />
      );

    return (
      <div
        role="alert"
        aria-live="polite"
        className="rounded-xl border border-oxide/50 bg-plate p-4 text-sm"
      >
        <div className="flex items-center gap-2 font-mono font-semibold text-oxide">
          {icon}
          <span>{error.kind}</span>
        </div>
        <p className="mt-1.5 text-chalk">{error.message}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="surface-plate rounded-xl p-4 font-mono text-sm text-ash">
        Output will appear here after you run the code.
      </div>
    );
  }

  return (
    <div className="surface-plate rounded-xl p-4 space-y-3" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-seam pb-2.5 text-xs font-mono">
        <div className="flex items-center gap-2">
          {result.ok ? (
            <span className="inline-flex items-center gap-1 rounded bg-verdigris/15 px-2 py-0.5 text-verdigris">
              <CheckCircle className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
              exit 0
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded bg-oxide/15 px-2 py-0.5 text-oxide">
              <WarningCircle className="h-3.5 w-3.5" weight="fill" aria-hidden="true" />
              compile/run failed
            </span>
          )}
          <span className="num text-ash">{result.durationMs}ms</span>
          {result.cached ? (
            <span className="rounded border border-seam bg-slab px-2 py-0.5 text-ash">
              cached
            </span>
          ) : null}
        </div>
        <span className="text-ash">{result.provider}</span>
      </div>

      {result.diagnostics.length > 0 ? (
        <ul className="space-y-2" aria-label="Compiler diagnostics">
          {result.diagnostics.map((d: DiagnosticData, idx: number) => {
            const isErr = d.level === 'error';
            const clickable = typeof d.line === 'number' && Boolean(onJumpToDiagnostic);
            return (
              <li key={`${d.code ?? d.level}-${idx}`}>
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => {
                    if (typeof d.line === 'number') {
                      onJumpToDiagnostic?.(d.line, d.column);
                    }
                  }}
                  className={`w-full text-left rounded-lg border px-3 py-2 font-mono text-xs transition-colors ${
                    isErr
                      ? 'border-oxide/40 bg-oxide/10 text-oxide'
                      : 'border-brass/40 bg-brass/10 text-brass'
                  } ${clickable ? 'hover:bg-slab cursor-pointer' : 'cursor-default'}`}
                >
                  <span className="font-semibold">
                    {d.level}
                    {d.code ? `[${d.code}]` : ''}:
                  </span>{' '}
                  <span className="text-chalk">{d.message}</span>
                  {typeof d.line === 'number' ? (
                    <span className="ml-2 text-ash">
                      (line {d.line}
                      {d.column ? `:${d.column}` : ''})
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {result.stdout ? (
        <div>
          <p className="font-mono text-xs text-ash mb-1">stdout</p>
          <pre className="overflow-x-auto rounded-lg bg-anvil/70 p-3 font-mono text-sm text-chalk">
            {result.stdout}
          </pre>
        </div>
      ) : null}

      {result.stderr ? (
        <details open={!result.ok && result.diagnostics.length === 0}>
          <summary className="cursor-pointer font-mono text-xs text-ash hover:text-chalk">
            Raw compiler stderr
          </summary>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-anvil/70 p-3 font-mono text-xs text-ash">
            {result.stderr}
          </pre>
        </details>
      ) : null}
    </div>
  );
}

