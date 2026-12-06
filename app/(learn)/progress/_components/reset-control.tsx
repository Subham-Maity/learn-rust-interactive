'use client';

import { HoldToConfirm } from '@/components/engine/hold-to-confirm';
import { useProgressStore } from '@/lib/progress/store';
import { toast } from 'sonner';

export function ResetControl() {
  const resetAll = useProgressStore((s) => s.resetAll);

  return (
    <div className="rounded-2xl border border-oxide/40 bg-slab p-6 space-y-3">
      <h2 className="font-display text-lg font-bold text-oxide">Reset all local progress</h2>
      <p className="text-sm text-ash">
        Deletes all completed games, checkpoint answers, drafts, and ranks from this browser. This cannot be undone unless you exported a JSON save file.
      </p>
      <HoldToConfirm
        label="Hold to wipe progress"
        confirmedLabel="Progress wiped"
        variant="oxide"
        onConfirm={() => {
          resetAll();
          toast.success('All local progress reset');
        }}
      />
    </div>
  );
}

