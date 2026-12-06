'use client';

import { useState } from 'react';
import { DownloadSimple, CheckCircle } from '@phosphor-icons/react';
import { exportProgress, formatExportFilename } from '@/lib/progress/export';
import { useProgressStore } from '@/lib/progress/store';
import { toast } from 'sonner';

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

export function ExportCard() {
  const progress = useProgressStore((s) => s.progress);
  const markExported = useProgressStore((s) => s.markExported);
  const [busy, setBusy] = useState(false);

  const lastExportedAt = progress.meta.lastExportedAt;
  const hasProgress = Object.keys(progress.topics).length > 0;
  const needsReminder =
    hasProgress &&
    (!lastExportedAt || progress.updatedAt - lastExportedAt > FOURTEEN_DAYS_MS);

  async function handleExport() {
    setBusy(true);
    try {
      await exportProgress(progress, (ts) => markExported(ts));
      toast.success(`Exported ${formatExportFilename()}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="surface-slab rounded-2xl p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-chalk">Export progress</h2>
          <p className="mt-1 text-sm text-ash">
            Downloads a portable JSON save file (<code className="font-mono text-chalk">{formatExportFilename()}</code>) with SHA-256 integrity check.
          </p>
        </div>
      </div>

      {lastExportedAt ? (
        <p className="inline-flex items-center gap-1.5 font-mono text-xs text-verdigris">
          <CheckCircle className="h-4 w-4" weight="fill" aria-hidden="true" />
          <span>Last exported {new Date(lastExportedAt).toLocaleDateString()}</span>
        </p>
      ) : needsReminder ? (
        <p className="font-mono text-xs text-brass">
          Tip: back up your browser progress as a JSON file so you never lose work.
        </p>
      ) : null}

      <div>
        <button
          type="button"
          disabled={busy}
          onClick={() => void handleExport()}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-ember px-5 py-2.5 text-sm font-bold text-anvil hover:bg-ember/90 disabled:opacity-60 transition-colors"
        >
          <DownloadSimple className="h-4 w-4" weight="bold" aria-hidden="true" />
          <span>{busy ? 'Exporting…' : 'Export progress'}</span>
        </button>
      </div>
    </div>
  );
}

