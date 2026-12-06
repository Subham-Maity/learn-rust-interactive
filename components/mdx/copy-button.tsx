'use client';

import { useState } from 'react';
import { Check, Copy } from '@phosphor-icons/react';

export function CopyButton({ text, label = 'Copy code' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={label}
      className="inline-flex items-center gap-1.5 rounded border border-seam bg-slab px-2.5 py-1 font-mono text-xs text-ash hover:text-chalk hover:border-temper transition-colors"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-verdigris" weight="bold" aria-hidden="true" />
          <span className="text-verdigris">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}

