'use client';

import { useMutation } from '@tanstack/react-query';
import { create } from 'zustand';
import { executeRustCode } from './client';
import type { RunRequestInput, RunResultData, RunnerClientError } from './types';

interface RunnerUiState {
  resultsByGameId: Record<string, RunResultData>;
  errorsByGameId: Record<string, RunnerClientError>;
  setResult: (gameId: string, result: RunResultData) => void;
  setError: (gameId: string, err: RunnerClientError) => void;
  clearGame: (gameId: string) => void;
}

export const useRunnerStore = create<RunnerUiState>()((set) => ({
  resultsByGameId: {},
  errorsByGameId: {},
  setResult(gameId, result) {
    set((s) => {
      const nextErrors = { ...s.errorsByGameId };
      delete nextErrors[gameId];
      return {
        resultsByGameId: { ...s.resultsByGameId, [gameId]: result },
        errorsByGameId: nextErrors,
      };
    });
  },
  setError(gameId, err) {
    set((s) => ({
      errorsByGameId: { ...s.errorsByGameId, [gameId]: err },
    }));
  },
  clearGame(gameId) {
    set((s) => {
      const nextRes = { ...s.resultsByGameId };
      const nextErr = { ...s.errorsByGameId };
      delete nextRes[gameId];
      delete nextErr[gameId];
      return { resultsByGameId: nextRes, errorsByGameId: nextErr };
    });
  },
}));

export function useRunCode(gameId: string) {
  const setResult = useRunnerStore((s) => s.setResult);
  const setError = useRunnerStore((s) => s.setError);
  const lastResult = useRunnerStore((s) => s.resultsByGameId[gameId]);
  const lastError = useRunnerStore((s) => s.errorsByGameId[gameId]);

  const mutation = useMutation<RunResultData, RunnerClientError, RunRequestInput>({
    mutationFn: executeRustCode,
    onSuccess(data) {
      setResult(gameId, data);
    },
    onError(err) {
      setError(gameId, err);
    },
  });

  return {
    ...mutation,
    lastResult,
    lastError,
  };
}

