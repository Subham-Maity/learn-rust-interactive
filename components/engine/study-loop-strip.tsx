const STEPS = ['predict', 'code', 'break', 'fix', 'explain'] as const;

export function StudyLoopStrip({ activeStep }: { activeStep?: (typeof STEPS)[number] }) {
  return (
    <ol
      aria-label="Study loop"
      className="flex flex-wrap items-center gap-1.5 font-mono text-xs text-ash"
    >
      {STEPS.map((step, i) => {
        const isActive = step === activeStep;
        return (
          <li key={step} className="inline-flex items-center gap-1.5">
            <span
              className={
                isActive
                  ? 'rounded bg-ember/15 px-1.5 py-0.5 text-ember font-semibold'
                  : 'px-1 py-0.5'
              }
            >
              {step}
            </span>
            {i < STEPS.length - 1 ? <span aria-hidden="true" className="text-seam">→</span> : null}
          </li>
        );
      })}
    </ol>
  );
}

