import Link from 'next/link';
import type { AnchorHTMLAttributes, HTMLAttributes, ReactElement } from 'react';
import { CodeStatic } from './code-static';
import { Callout } from './callout';
import { Faq, FaqItem } from './faq';
import { TsVsRust, Learn, Why, DropHabit } from './lesson-sections';
import { Visual } from './visual';
import { CompilerFight } from '@/components/engine/compiler-fight';
import { PredictIt } from '@/components/engine/predict-it';
import { BuildIt } from '@/components/engine/build-it';
import { RunnableCode } from '@/components/engine/runnable-code';
import { Forge2DGame } from '@/components/engine/forge-2d-game';
import { Checkpoint, Q } from '@/components/engine/checkpoint';

function MdxLink({ href, children, ...props }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  if (href?.startsWith('/') || href?.startsWith('#')) {
    return (
      <Link href={href} className="text-temper underline underline-offset-4 hover:text-chalk" {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-temper underline underline-offset-4 hover:text-chalk"
      {...props}
    >
      {children}
    </a>
  );
}

interface PreChildProps {
  children?: string;
  className?: string;
}

async function MdxPre({ children }: HTMLAttributes<HTMLPreElement>) {
  const child = children as unknown as ReactElement<PreChildProps> | undefined;
  const raw = typeof child?.props?.children === 'string' ? child.props.children : '';
  const className = child?.props?.className ?? '';
  const lang = className.replace(/^language-/, '') || 'rust';

  return <CodeStatic code={raw} lang={lang} />;
}

export const mdxComponents = {
  a: MdxLink,
  pre: MdxPre,
  code: ({ children, ...props }: HTMLAttributes<HTMLElement>) => (
    <code className="rounded bg-plate px-1.5 py-0.5 font-mono text-[0.9em] text-chalk" {...props}>
      {children}
    </code>
  ),
  ul: ({ children, ...props }: HTMLAttributes<HTMLUListElement>) => (
    <ul className="my-4 list-disc space-y-2 pl-6 text-chalk/95" {...props}>
      {children}
    </ul>
  ),
  ol: ({ children, ...props }: HTMLAttributes<HTMLOListElement>) => (
    <ol className="my-4 list-decimal space-y-2 pl-6 text-chalk/95" {...props}>
      {children}
    </ol>
  ),
  Callout,
  Faq,
  FaqItem,
  TsVsRust,
  Learn,
  Why,
  DropHabit,
  Visual,
  CompilerFight,
  PredictIt,
  BuildIt,
  RunnableCode,
  Forge2DGame,
  Checkpoint,
  Q,
};

