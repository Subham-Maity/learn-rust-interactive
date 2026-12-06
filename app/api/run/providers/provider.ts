import type { RunRequestData, RunResultData } from '../run.dto';

export interface RunnerProvider {
  readonly name: string;
  execute(req: RunRequestData, signal: AbortSignal): Promise<RunResultData>;
}

