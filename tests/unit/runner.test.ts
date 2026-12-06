import { describe, it, expect, beforeEach } from 'vitest';
import { parseRustcDiagnostics } from '@/app/api/run/run.diagnostics';
import { handleRunPost } from '@/app/api/run/route';
import { resetRunnerServiceForTests, RunnerTimeoutError } from '@/app/api/run/run.service';
import type { RunnerProvider } from '@/app/api/run/providers/provider';

const FIXTURES = {
  E0308: `error[E0308]: mismatched types
 --> src/main.rs:2:18
  |
2 |     let x: i32 = "hello";
  |            ---   ^^^^^^^ expected \`i32\`, found \`&str\`
  |            |
  |            expected due to this
error: could not compile \`playground\` (bin "playground") due to 1 previous error`,

  E0382: `error[E0382]: borrow of moved value: \`a\`
 --> src/main.rs:4:20
  |
2 |     let a = String::from("key");
  |         - move occurs because \`a\` has type \`String\`, which does not implement the \`Copy\` trait
3 |     let b = a;
  |             - value moved here
4 |     println!("{}", a);
  |                    ^ value borrowed here after move`,

  E0425: `error[E0425]: cannot find value \`statuz\` in this scope
 --> src/main.rs:3:27
  |
3 |     println!("status: {}", statuz);
  |                           ^^^^^^ help: a local variable with a similar name exists: \`status\``,

  E0502: `error[E0502]: cannot borrow \`v\` as mutable because it is also borrowed as immutable
 --> src/main.rs:4:5
  |
3 |     let first = &v[0];
  |                  - immutable borrow occurs here
4 |     v.push(4);
  |     ^^^^^^^^^ mutable borrow occurs here
5 |     println!("{}", first);
  |                    ----- immutable borrow later used here`,

  clippy: `warning: approximate value of \`f{32, 64}::consts::PI\` found
 --> src/main.rs:2:14
  |
2 |     let pi = 3.14159;
  |              ^^^^^^^
  |
  = note: \`#[warn(clippy::approx_constant)]\` on by default
warning: \`playground\` (bin "playground") generated 1 warning`,

  warningOnly: `warning: unused variable: \`x\`
 --> src/main.rs:2:9
  |
2 |     let x = 5;
  |         ^ help: if this is intentional, prefix it with an underscore: \`_x\`
warning: \`playground\` (bin "playground") generated 1 warning`,

  panic: `thread 'main' panicked at src/main.rs:2:5:
explicit panic
note: run with \`RUST_BACKTRACE=1\` environment variable to display a backtrace`,
};

describe('rustc diagnostics parser (M4)', () => {
  it('parses E0308, E0382, E0425, E0502 with code, line, and column', () => {
    for (const [code, stderr] of [
      ['E0308', FIXTURES.E0308],
      ['E0382', FIXTURES.E0382],
      ['E0425', FIXTURES.E0425],
      ['E0502', FIXTURES.E0502],
    ] as const) {
      const diags = parseRustcDiagnostics(stderr);
      expect(diags).toHaveLength(1);
      expect(diags[0].level).toBe('error');
      expect(diags[0].code).toBe(code);
      expect(diags[0].line).toBeTypeOf('number');
      expect(diags[0].column).toBeTypeOf('number');
    }
  });

  it('parses clippy lint names and warning-only output', () => {
    const clippyDiags = parseRustcDiagnostics(FIXTURES.clippy);
    expect(clippyDiags).toHaveLength(1);
    expect(clippyDiags[0].level).toBe('warning');
    expect(clippyDiags[0].code).toBe('clippy::approx_constant');
    expect(clippyDiags[0].line).toBe(2);

    const warnDiags = parseRustcDiagnostics(FIXTURES.warningOnly);
    expect(warnDiags).toHaveLength(1);
    expect(warnDiags[0].level).toBe('warning');
    expect(warnDiags[0].line).toBe(2);
  });

  it('handles panic stderr without crashing', () => {
    const diags = parseRustcDiagnostics(FIXTURES.panic);
    expect(Array.isArray(diags)).toBe(true);
    expect(diags.some((d) => d.level === 'note')).toBe(true);
  });
});

describe('/api/run route integration (M4)', () => {
  beforeEach(() => {
    resetRunnerServiceForTests();
  });

  function makeRequest(body: unknown, ip = '10.0.0.1'): Request {
    return new Request('http://localhost/api/run', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': ip,
      },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    });
  }

  it('returns success and caches repeat calls', async () => {
    let calls = 0;
    const provider: RunnerProvider = {
      name: 'mock',
      async execute() {
        calls += 1;
        return {
          ok: true,
          stdout: 'hi\n',
          stderr: '',
          diagnostics: [],
          durationMs: 42,
          cached: false,
          provider: 'mock',
        };
      },
    };

    const res1 = await handleRunPost(
      makeRequest({ code: 'fn main(){println!("hi")}', channel: 'stable' }),
      provider
    );
    expect(res1.status).toBe(200);
    const body1 = await res1.json();
    expect(body1.ok).toBe(true);
    expect(body1.cached).toBe(false);

    const res2 = await handleRunPost(
      makeRequest({ code: 'fn main(){println!("hi")}', channel: 'stable' }),
      provider
    );
    expect(res2.status).toBe(200);
    const body2 = await res2.json();
    expect(body2.cached).toBe(true);
    expect(calls).toBe(1);
  });

  it('returns compile errors with parsed diagnostics', async () => {
    const provider: RunnerProvider = {
      name: 'mock',
      async execute() {
        return {
          ok: false,
          stdout: '',
          stderr: FIXTURES.E0425,
          diagnostics: parseRustcDiagnostics(FIXTURES.E0425),
          durationMs: 55,
          cached: false,
          provider: 'mock',
        };
      },
    };

    const res = await handleRunPost(
      makeRequest({ code: 'fn main(){println!("{}", x);}', channel: 'stable' }),
      provider
    );
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(false);
    expect(body.diagnostics[0].code).toBe('E0425');
  });

  it('returns 504 on timeout', async () => {
    const provider: RunnerProvider = {
      name: 'mock',
      async execute() {
        throw new RunnerTimeoutError();
      },
    };

    const res = await handleRunPost(
      makeRequest({ code: 'fn main(){}', channel: 'stable' }),
      provider
    );
    expect(res.status).toBe(504);
  });

  it('rejects oversize, invalid, and extra-field bodies and enforces rate limit', async () => {
    const provider: RunnerProvider = {
      name: 'mock',
      async execute() {
        return {
          ok: true,
          stdout: '',
          stderr: '',
          diagnostics: [],
          durationMs: 1,
          cached: false,
          provider: 'mock',
        };
      },
    };

    const oversize = await handleRunPost(makeRequest('x'.repeat(40_000)), provider);
    expect(oversize.status).toBe(413);

    const invalid = await handleRunPost(makeRequest({ code: '', channel: 'nightly' }), provider);
    expect(invalid.status).toBe(400);

    const extraField = await handleRunPost(
      makeRequest({ code: 'fn main(){}', channel: 'stable', extra: true }),
      provider
    );
    expect(extraField.status).toBe(400);

    // Exhaust rate limit (15 tokens)
    let hit429 = false;
    for (let i = 0; i < 20; i++) {
      const r = await handleRunPost(
        makeRequest({ code: `fn main(){let _=${i};}`, channel: 'stable' }, '10.0.0.99'),
        provider
      );
      if (r.status === 429) {
        hit429 = true;
        break;
      }
    }
    expect(hit429).toBe(true);
  });
});

