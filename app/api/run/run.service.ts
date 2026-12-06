import { createHash } from 'node:crypto';
import type { RunnerProvider } from './providers/provider';
import { PlaygroundProvider } from './providers/playground.provider';
import { DisabledProvider } from './providers/disabled.provider';
import type { RunRequestData, RunResultData } from './run.dto';

const CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_CACHE_ENTRIES = 200;
const REQUEST_TIMEOUT_MS = 15_000;

interface CacheEntry {
  result: RunResultData;
  expiresAt: number;
}

const cache = new Map<string, CacheEntry>();

interface Bucket {
  tokens: number;
  lastRefill: number;
}

const RATE_CAPACITY = 15;
const RATE_REFILL_PER_MS = 15 / 60_000; // 15 requests/min per IP
const buckets = new Map<string, Bucket>();

export function checkRateLimit(ip: string, now: number = Date.now()): boolean {
  const existing = buckets.get(ip);
  if (!existing) {
    buckets.set(ip, { tokens: RATE_CAPACITY - 1, lastRefill: now });
    return true;
  }

  const elapsed = Math.max(0, now - existing.lastRefill);
  const refilled = Math.min(RATE_CAPACITY, existing.tokens + elapsed * RATE_REFILL_PER_MS);
  if (refilled < 1) {
    existing.tokens = refilled;
    existing.lastRefill = now;
    return false;
  }

  existing.tokens = refilled - 1;
  existing.lastRefill = now;
  return true;
}

export function resetRunnerServiceForTests(): void {
  cache.clear();
  buckets.clear();
}

export function selectProvider(): RunnerProvider {
  const env = process.env.RUNNER_PROVIDER?.toLowerCase();
  if (env === 'disabled') return new DisabledProvider();
  return new PlaygroundProvider();
}

function cacheKey(req: RunRequestData): string {
  const normalized = JSON.stringify({
    code: req.code.trimEnd(),
    channel: req.channel,
    edition: req.edition,
    mode: req.mode,
    crateType: req.crateType,
    tests: req.tests,
    backtrace: req.backtrace,
    tool: req.tool,
  });
  return createHash('sha256').update(normalized).digest('hex');
}

function getCached(key: string, now: number): RunResultData | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= now) {
    cache.delete(key);
    return null;
  }
  // LRU refresh
  cache.delete(key);
  cache.set(key, entry);
  return { ...entry.result, cached: true };
}

function setCached(key: string, result: RunResultData, now: number): void {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  cache.set(key, { result: { ...result, cached: false }, expiresAt: now + CACHE_TTL_MS });
}

export class RunnerTimeoutError extends Error {
  constructor() {
    super('Runner timed out after 15 seconds.');
    this.name = 'RunnerTimeoutError';
  }
}

function isNetworkError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  if (err.name === 'AbortError' || err.name === 'TimeoutError') return false;
  return err instanceof TypeError || /fetch|network|econnreset|enotfound|etimedout/i.test(err.message);
}

export async function runWithProvider(
  req: RunRequestData,
  provider: RunnerProvider = selectProvider()
): Promise<RunResultData> {
  const now = Date.now();
  const key = cacheKey(req);
  if (provider.name !== 'disabled') {
    const cached = getCached(key, now);
    if (cached) return cached;
  }

  let attempt = 0;
  while (attempt < 2) {
    attempt += 1;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new RunnerTimeoutError()), REQUEST_TIMEOUT_MS);

    try {
      const result = await provider.execute(req, controller.signal);
      clearTimeout(timer);
      if (provider.name !== 'disabled') {
        setCached(key, result, Date.now());
      }
      return result;
    } catch (err) {
      clearTimeout(timer);
      if (controller.signal.aborted) {
        throw new RunnerTimeoutError();
      }
      if (attempt === 1 && isNetworkError(err)) {
        continue;
      }
      throw err;
    }
  }

  throw new Error('Unreachable runner state');
}

