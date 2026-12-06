'use client';

import { useRef, useState } from 'react';
import { UploadSimple, Warning, ArrowCounterClockwise } from '@phosphor-icons/react';
import {
  backupBeforeImport,
  previewImportFile,
  restoreImportBackup,
  type ImportPreviewResult,
} from '@/lib/progress/import';
import { useProgressStore } from '@/lib/progress/store';
import { HoldToConfirm } from '@/components/engine/hold-to-confirm';
import { toast } from 'sonner';

export function ImportPanel() {
  const progress = useProgressStore((s) => s.progress);
  const replaceState = useProgressStore((s) => s.replaceState);
  const mergeState = useProgressStore((s) => s.mergeState);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<ImportPreviewResult | null>(null);
  const [canUndo, setCanUndo] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const res = await previewImportFile(file, progress);
    setPreview(res);
  }

  function applyImport(mode: 'replace' | 'merge') {
    if (!preview?.valid || !preview.parsedState) return;
    backupBeforeImport(progress);
    if (mode === 'replace') {
      replaceState(preview.parsedState);
      toast.success('Progress replaced from save file');
    } else {
      mergeState(preview.parsedState);
      toast.success('Progress merged from save file');
    }
    setPreview(null);
    setCanUndo(true);
    setTimeout(() => setCanUndo(false), 30_000);
  }

  function handleUndo() {
    const backup = restoreImportBackup();
    if (!backup) return;
    replaceState(backup);
    setCanUndo(false);
    toast.success('Restored previous progress');
  }

  return (
    <div className="surface-slab rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-chalk">Import progress</h2>
          <p className="mt-1 text-sm text-ash">
            Drop a <code className="font-mono text-chalk">.json</code> save file to preview changes before applying.
          </p>
        </div>

        {canUndo ? (
          <button
            type="button"
            onClick={handleUndo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-temper/50 bg-plate px-3 py-1.5 font-mono text-xs text-temper hover:bg-slab"
          >
            <ArrowCounterClockwise className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Undo import</span>
          </button>
        ) : null}
      </div>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void handleFile(e.dataTransfer.files[0]);
        }}
        className="rounded-xl border-2 border-dashed border-seam bg-plate/60 p-6 text-center"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          aria-label="Choose progress JSON file"
          onChange={(e) => void handleFile(e.target.files?.[0])}
          className="sr-only"
        />
        <UploadSimple className="mx-auto h-7 w-7 text-ash" aria-hidden="true" />
        <p className="mt-2 text-sm text-ash">Drag and drop your save file here, or</p>
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-3 rounded-lg border border-seam bg-slab px-4 py-2 text-xs font-semibold text-chalk hover:border-temper"
        >
          Select JSON file
        </button>
      </div>

      {preview && !preview.valid ? (
        <div role="alert" className="rounded-xl border border-oxide/50 bg-oxide/10 p-4 text-sm text-oxide space-y-1">
          {preview.errors.map((err) => (
            <p key={err}>{err}</p>
          ))}
        </div>
      ) : null}

      {preview && preview.valid && preview.afterReplace ? (
        <div className="rounded-xl border border-seam bg-plate p-5 space-y-4">
          {preview.warnings.length > 0 ? (
            <div className="flex items-start gap-2 rounded-lg border border-brass/50 bg-brass/10 p-3 text-xs text-brass">
              <Warning className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div>{preview.warnings.join(' ')}</div>
            </div>
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2 font-mono text-xs">
            <div className="rounded-lg border border-seam bg-slab p-3.5">
              <p className="text-ash">Current (Before)</p>
              <p className="num mt-1 text-base font-bold text-chalk">{preview.before.xp} XP</p>
              <p className="num text-ash">
                {preview.before.completedTopics} topics · {preview.before.unlockedRanks} ranks
              </p>
            </div>
            <div className="rounded-lg border border-verdigris/40 bg-slab p-3.5">
              <p className="text-verdigris">File (After Replace)</p>
              <p className="num mt-1 text-base font-bold text-chalk">{preview.afterReplace.xp} XP</p>
              <p className="num text-ash">
                {preview.afterReplace.completedTopics} topics · {preview.afterReplace.unlockedRanks} ranks
              </p>
            </div>
          </div>

          {preview.orphans.length > 0 ? (
            <p className="font-mono text-xs text-ash">
              Note: {preview.orphans.length} unknown id(s) preserved in state but excluded from XP.
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => applyImport('merge')}
              className="min-h-[44px] rounded-lg bg-verdigris px-4 py-2 text-xs font-bold text-anvil hover:bg-verdigris/90"
            >
              Merge progress
            </button>

            <HoldToConfirm
              label="Hold to replace progress"
              confirmedLabel="Replaced"
              variant="oxide"
              onConfirm={() => applyImport('replace')}
            />

            <button
              type="button"
              onClick={() => setPreview(null)}
              className="text-xs text-ash hover:text-chalk px-2 py-2"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

