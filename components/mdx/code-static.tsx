import { codeToHtml } from 'shiki';
import { CopyButton } from './copy-button';

interface CodeStaticProps {
  code: string;
  lang?: string;
  filename?: string;
}

export async function CodeStatic({ code, lang = 'rust', filename }: CodeStaticProps) {
  const trimmed = code.replace(/\n$/, '');
  let html: string;
  try {
    html = await codeToHtml(trimmed, {
      lang: lang || 'text',
      theme: 'github-dark-default',
    });
  } catch {
    html = await codeToHtml(trimmed, {
      lang: 'text',
      theme: 'github-dark-default',
    });
  }

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-seam bg-plate">
      <div className="flex items-center justify-between border-b border-seam px-4 py-2 text-xs text-ash">
        <span className="font-mono">{filename || lang}</span>
        <CopyButton text={trimmed} />
      </div>
      <div
        className="overflow-x-auto p-4 text-[14px] leading-[1.7] [&_pre]:!bg-transparent [&_pre]:!m-0 [&_pre]:!p-0 [&_code]:!font-mono"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

