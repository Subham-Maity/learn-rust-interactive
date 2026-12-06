import type { DiagnosticData } from './run.dto';

const HEADER_RE = /^(error|warning|note|help)(?:\[([A-Z]\d{4})\])?:\s+(.+)$/;
const SPAN_RE = /^\s*-->\s*[^:]+:(\d+):(\d+)\s*$/;
const CLIPPY_LINT_RE = /#\[warn\((clippy::[a-z0-9_]+)\)\]|(clippy::[a-z0-9_]+)/;

export function parseRustcDiagnostics(stderr: string): DiagnosticData[] {
  if (!stderr) return [];
  const lines = stderr.split(/\r?\n/);
  const diagnostics: DiagnosticData[] = [];
  let current: DiagnosticData | null = null;

  for (const line of lines) {
    const header = line.match(HEADER_RE);
    if (header) {
      const level = header[1] as DiagnosticData['level'];
      const code = header[2];
      const message = header[3].trim();

      // Skip summary lines like "error: could not compile ..." or "warning: `pkg` generated 2 warnings"
      if (
        (level === 'error' && message.startsWith('could not compile ')) ||
        (level === 'error' && message.startsWith('aborting due to ')) ||
        (level === 'warning' && /\bgenerated \d+ warning/.test(message))
      ) {
        current = null;
        continue;
      }

      current = {
        level,
        ...(code ? { code } : {}),
        message,
      };
      diagnostics.push(current);
      continue;
    }

    if (current) {
      const span = line.match(SPAN_RE);
      if (span && current.line === undefined) {
        current.line = Number(span[1]);
        current.column = Number(span[2]);
        continue;
      }

      if (!current.code) {
        const clippy = line.match(CLIPPY_LINT_RE);
        if (clippy) {
          current.code = clippy[1] ?? clippy[2];
        }
      }
    }
  }

  return diagnostics;
}

