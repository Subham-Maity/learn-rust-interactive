import type { SVGProps } from 'react';

export function ForgeMark({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M4 9.5h20l-2.5 5H18v4.5h3.5L23 23H5l1.5-4H10v-4.5H6.5L4 9.5Z"
        fill="currentColor"
      />
      <path
        d="M11 4.5h6l-1.2 3h-3.6l-1.2-3Z"
        fill="var(--color-ember)"
      />
    </svg>
  );
}

