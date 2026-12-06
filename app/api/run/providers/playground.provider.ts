import type { RunnerProvider } from './provider';
import type { RunRequestData, RunResultData } from '../run.dto';
import { parseRustcDiagnostics } from '../run.diagnostics';

const PLAYGROUND_BASE = 'https://play.rust-lang.org';

interface PlaygroundExecuteResponse {
  success: boolean;
  stdout: string;
  stderr: string;
}

interface PlaygroundFormatResponse {
  success: boolean;
  code: string;
  stdout: string;
  stderr: string;
}

export class PlaygroundProvider implements RunnerProvider {
  readonly name = 'rust-playground';

  async execute(req: RunRequestData, signal: AbortSignal): Promise<RunResultData> {
    const start = Date.now();

    if (req.tool === 'format') {
      const res = await fetch(`${PLAYGROUND_BASE}/format`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          code: req.code,
          edition: req.edition,
        }),
        signal,
      });

      if (!res.ok) {
        throw new Error(`Playground format failed with HTTP ${res.status}`);
      }

      const data = (await res.json()) as PlaygroundFormatResponse;
      return {
        ok: data.success,
        stdout: data.code || data.stdout || '',
        stderr: data.stderr || '',
        diagnostics: parseRustcDiagnostics(data.stderr || ''),
        durationMs: Date.now() - start,
        cached: false,
        provider: this.name,
      };
    }

    const endpoint = req.tool === 'clippy' ? `${PLAYGROUND_BASE}/clippy` : `${PLAYGROUND_BASE}/execute`;
    const body =
      req.tool === 'clippy'
        ? {
            code: req.code,
            edition: req.edition,
            crateType: req.crateType,
            channel: req.channel,
          }
        : {
            channel: req.channel,
            mode: req.mode,
            edition: req.edition,
            crateType: req.crateType,
            tests: req.tests,
            backtrace: req.backtrace,
            code: req.code,
          };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
      signal,
    });

    if (!res.ok) {
      throw new Error(`Playground ${req.tool} failed with HTTP ${res.status}`);
    }

    const data = (await res.json()) as PlaygroundExecuteResponse;
    const stderr = data.stderr ?? '';
    return {
      ok: Boolean(data.success),
      stdout: data.stdout ?? '',
      stderr,
      diagnostics: parseRustcDiagnostics(stderr),
      durationMs: Date.now() - start,
      cached: false,
      provider: this.name,
    };
  }
}

