import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TopicProvider } from '@/components/engine/topic-context';
import { PredictIt } from '@/components/engine/predict-it';
import { BuildIt } from '@/components/engine/build-it';
import { Checkpoint, Q } from '@/components/engine/checkpoint';
import { CompilerFight } from '@/components/engine/compiler-fight';
import { Forge2DGame } from '@/components/engine/forge-2d-game';
import { useProgressStore } from '@/lib/progress/store';
import { useRunnerStore } from '@/lib/runner/hooks';

function wrapper(ui: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <QueryClientProvider client={qc}>
      <TopicProvider topicId="1.1" gameIds={['fight-1', 'pred-1', 'build-1']} questionIds={['q-1']}>
        {ui}
      </TopicProvider>
    </QueryClientProvider>
  );
}

describe('engine components (M5)', () => {
  beforeEach(() => {
    useProgressStore.getState().resetAll();
    useRunnerStore.getState().clearGame('fight-1');
  });

  it('PredictIt locks prediction immutably and requires Reset Rule when output differs', () => {
    render(
      wrapper(
        <PredictIt
          id="pred-1"
          runner="local"
          expectStdout="Count is 10"
          code={'fn main() { println!("Count is 10"); }'}
        />
      )
    );

    const textarea = screen.getByLabelText(/Phase 1/);
    const lockBtn = screen.getByRole('button', { name: /Lock prediction/i });
    expect(lockBtn).toHaveProperty('disabled', true);

    fireEvent.change(textarea, { target: { value: 'Wrong guess output' } });
    expect(lockBtn).toHaveProperty('disabled', false);
    fireEvent.click(lockBtn);

    // Prediction is now locked; textarea gone, reveal button visible
    expect(screen.queryByLabelText(/Phase 1/)).toBeNull();
    const revealBtn = screen.getByRole('button', { name: /Run & reveal/i });
    fireEvent.click(revealBtn);

    // Reset Rule should appear and gate completion
    const resetInput = screen.getByPlaceholderText(/The actual output differed/i);
    const saveResetBtn = screen.getByRole('button', { name: /Save Reset Rule/i });
    expect(saveResetBtn).toHaveProperty('disabled', true);

    fireEvent.change(resetInput, {
      target: { value: 'Because the macro prints Count is 10 to stdout.' },
    });
    expect(saveResetBtn).toHaveProperty('disabled', false);
    fireEvent.click(saveResetBtn);

    expect(useProgressStore.getState().progress.topics['1.1']?.games['pred-1']?.done).toBe(true);
  });

  it('BuildIt requires explicit attestation before marking done', () => {
    render(
      wrapper(
        <BuildIt
          id="build-1"
          commands={[{ cmd: 'cargo run --quiet', expect: 'exit 0' }]}
          winCondition="Prints banner"
        />
      )
    );

    expect(useProgressStore.getState().progress.topics['1.1']?.games['build-1']?.done).toBeFalsy();
    const confirmBtn = screen.getByRole('button', { name: /Confirm Hold to confirm/i });
    fireEvent.click(confirmBtn);
    expect(useProgressStore.getState().progress.topics['1.1']?.games['build-1']?.done).toBe(true);
  });

  it('Checkpoint enforces min 15 chars before committing', () => {
    render(
      wrapper(
        <Checkpoint>
          <Q id="q-1">What does cargo new create?</Q>
        </Checkpoint>
      )
    );

    const textarea = screen.getByLabelText('Checkpoint answer');
    const commitBtn = screen.getByRole('button', { name: /Commit answer/i });
    expect(commitBtn).toHaveProperty('disabled', true);

    fireEvent.change(textarea, { target: { value: 'Cargo.toml and src/main.rs' } });
    expect(commitBtn).toHaveProperty('disabled', false);
    fireEvent.click(commitBtn);

    expect(useProgressStore.getState().progress.topics['1.1']?.checkpoint['q-1']?.answer).toBe(
      'Cargo.toml and src/main.rs'
    );
  });

  it('CompilerFight evaluates forbid, require, and starter diff checks', () => {
    render(
      wrapper(
        <CompilerFight
          id="fight-1"
          runner="local"
          expectedError="E0425"
          forbid={['.clone()']}
          require={['status']}
          goal="Print status: 1"
          rule="Keep println!"
          code={'fn main() { println!("status: {}", statuz); }'}
        />
      )
    );

    expect(screen.getByText(/Expected: E0425/)).toBeTruthy();
    const confirmBtn = screen.getByRole('button', { name: /Confirm Hold to confirm local fix/i });
    fireEvent.click(confirmBtn);
    expect(useProgressStore.getState().progress.topics['1.1']?.games['fight-1']?.done).toBe(true);
  });

  it('Checkpoint MCQ verifies selection and commits answer, and Reference Answer toggles', () => {
    render(
      wrapper(
        <Checkpoint>
          <Q
            id="q-1"
            type="mcq"
            options={['Wrong option', 'Cargo.toml and src/main.rs']}
            correctIndex={1}
            explain="cargo new creates Cargo.toml and src/main.rs."
          >
            What does cargo new create?
          </Q>
        </Checkpoint>
      )
    );

    fireEvent.click(screen.getByRole('radio', { name: /Wrong option/i }));
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    expect(screen.getByText(/Not quite right/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('radio', { name: /Cargo\.toml and src\/main\.rs/i }));
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    expect(screen.getByText(/cargo new creates Cargo\.toml/i)).toBeTruthy();
    expect(useProgressStore.getState().progress.topics['1.1']?.checkpoint['q-1']?.answer).toContain(
      '[MCQ Verified]'
    );
  });

  it('Checkpoint text mode shows predefined reference answer toggle and Copy AI Prompt', () => {
    render(
      wrapper(
        <Checkpoint>
          <Q id="q-1" sampleAnswer="Reference explanation for honest comparison.">
            Explain why Rust avoids GC pauses.
          </Q>
        </Checkpoint>
      )
    );

    expect(screen.queryByText(/Reference explanation for honest comparison/i)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Reference answer/i }));
    expect(screen.getByText(/Reference explanation for honest comparison/i)).toBeTruthy();
    expect(screen.getByRole('button', { name: /Copy AI Prompt/i })).toBeTruthy();
  });

  it('Forge2DGame clears waves and marks game done', () => {
    render(
      wrapper(
        <Forge2DGame
          id="build-1"
          mode="pipeline"
          nodes={[
            { id: 'rustc', label: 'rustc' },
            { id: 'cargo', label: 'cargo' },
          ]}
          waves={[
            {
              id: 'w1',
              packet: 'hello.rs',
              mission: 'Compile single file',
              targetNodeId: 'rustc',
              outputLabel: 'hello.exe',
              insight: 'Single file compile',
            },
          ]}
        />
      )
    );

    const station = screen.getByRole('button', { name: /Select 2D station rustc/i });
    fireEvent.click(station);
    expect(useProgressStore.getState().progress.topics['1.1']?.games['build-1']?.done).toBe(true);
  });
});

