import { RunResult } from '@/app/api/run/run.dto';
import { RunnerClientError, type RunRequestInput, type RunResultData } from './types';

export async function executeRustCode(input: RunRequestInput): Promise<RunResultData> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new RunnerClientError('offline', 'You appear to be offline. Reconnect or run locally with cargo.');
  }

  let response: Response;
  try {
    response = await fetch('/api/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  } catch {
    throw new RunnerClientError('offline', 'Could not reach the runner API. Check your connection.');
  }

  if (response.status === 429) {
    throw new RunnerClientError('rate-limited', 'Too many runs in a short window. Wait a moment and try again.');
  }
  if (response.status === 504) {
    throw new RunnerClientError('timeout', 'The compiler took longer than 15 seconds and timed out.');
  }
  if (!response.ok) {
    let message = `Runner failed with status ${response.status}`;
    try {
      const errBody = (await response.json()) as { message?: string };
      if (errBody?.message) message = errBody.message;
    } catch {
      // ignore parse failure
    }
    throw new RunnerClientError('provider-error', message);
  }

  const data = await response.json();
  return RunResult.parse(data);
}

