'use client';

import { CopyButton } from './copy-button';

export function CodeStaticClient({
  code,
  lang = 'rust',
}: {
  code: string;
  lang?: string;
}) {
  const trimmed = code.replace(/\n$/, '');
  return (
    <div className="overflow-hidden rounded-xl border border-seam bg-slab">
      <div className="flex items-center justify-between border-b border-seam px-4 py-2 text-xs text-ash">
        <span className="font-mono">{lang}</span>
        <CopyButton text={trimmed} />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[14px] leading-[1.7] text-chalk">
        <code>{trimmed}</code>
      </pre>
    </div>
  );
}

