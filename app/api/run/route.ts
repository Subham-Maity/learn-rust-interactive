import { NextResponse } from 'next/server';
import { RunRequest, RunResult } from './run.dto';
import { checkRateLimit, RunnerTimeoutError, runWithProvider } from './run.service';
import type { RunnerProvider } from './providers/provider';

const MAX_BODY_BYTES = 32 * 1024;

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') || '127.0.0.1';
}

export async function handleRunPost(
  request: Request,
  providerOverride?: RunnerProvider
): Promise<Response> {
  const ip = getClientIp(request);
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'rate-limited', message: 'Too many code runs. Wait a moment and try again.' },
      { status: 429 }
    );
  }

  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json(
      { error: 'invalid-request', message: 'Could not read request body.' },
      { status: 400 }
    );
  }

  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: 'payload-too-large', message: 'Request body exceeds 32 KB limit.' },
      { status: 413 }
    );
  }

  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return NextResponse.json(
      { error: 'invalid-json', message: 'Request body must be valid JSON.' },
      { status: 400 }
    );
  }

  const parsed = RunRequest.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'validation-error',
        message: parsed.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; '),
      },
      { status: 400 }
    );
  }

  try {
    const result = await runWithProvider(parsed.data, providerOverride);
    const validated = RunResult.parse(result);
    return NextResponse.json(validated, { status: 200 });
  } catch (err) {
    if (err instanceof RunnerTimeoutError) {
      return NextResponse.json(
        { error: 'timeout', message: err.message },
        { status: 504 }
      );
    }
    const message = err instanceof Error ? err.message : 'Runner provider error';
    return NextResponse.json(
      { error: 'provider-error', message },
      { status: 502 }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  return handleRunPost(request);
}

