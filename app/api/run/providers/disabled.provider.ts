import type { RunnerProvider } from './provider';
import type { RunRequestData, RunResultData } from '../run.dto';

export class DisabledProvider implements RunnerProvider {
  readonly name = 'disabled';

  async execute(req: RunRequestData): Promise<RunResultData> {
    return {
      ok: false,
      stdout: '',
      stderr: `Runner is disabled on this deployment. Run locally with \`cargo ${req.tool === 'format' ? 'fmt' : req.tool}\`.`,
      diagnostics: [],
      durationMs: 0,
      cached: false,
      provider: this.name,
    };
  }
}

