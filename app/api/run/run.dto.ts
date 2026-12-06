import { z } from 'zod';

export const RunRequest = z
  .object({
    code: z.string().min(1).max(20_000),
    channel: z.literal('stable'),
    edition: z.enum(['2021', '2024']).default('2024'),
    mode: z.enum(['debug', 'release']).default('debug'),
    crateType: z.enum(['bin', 'lib']).default('bin'),
    tests: z.boolean().default(false),
    backtrace: z.boolean().default(false),
    tool: z.enum(['run', 'clippy', 'format']).default('run'),
  })
  .strict();

export type RunRequestInput = z.input<typeof RunRequest>;
export type RunRequestData = z.infer<typeof RunRequest>;

export const Diagnostic = z.object({
  level: z.enum(['error', 'warning', 'note', 'help']),
  code: z.string().optional(),
  message: z.string(),
  line: z.number().int().optional(),
  column: z.number().int().optional(),
});

export type DiagnosticData = z.infer<typeof Diagnostic>;

export const RunResult = z.object({
  ok: z.boolean(),
  stdout: z.string(),
  stderr: z.string(),
  diagnostics: z.array(Diagnostic),
  durationMs: z.number().int(),
  cached: z.boolean(),
  provider: z.string(),
});

export type RunResultData = z.infer<typeof RunResult>;

