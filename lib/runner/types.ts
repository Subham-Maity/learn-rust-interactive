export type { DiagnosticData, RunRequestData, RunRequestInput, RunResultData } from '@/app/api/run/run.dto';

export type RunnerErrorKind = 'offline' | 'rate-limited' | 'timeout' | 'provider-error';

export class RunnerClientError extends Error {
  readonly kind: RunnerErrorKind;

  constructor(kind: RunnerErrorKind, message: string) {
    super(message);
    this.name = 'RunnerClientError';
    this.kind = kind;
  }
}

