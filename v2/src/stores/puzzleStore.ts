import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

export type PuzzleStatus = 'idle' | 'solving' | 'solved' | 'failed';

export const usePuzzleStore = defineStore('puzzle', () => {
  const currentPuzzleId = ref<string | null>(null);
  const status = ref<PuzzleStatus>('idle');
  const attempts = ref(0);
  const hintsUsed = ref(0);
  const difficulty = ref<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const isActive = computed(() => currentPuzzleId.value !== null);
  const isComplete = computed(() => status.value === 'solved');

  function start(id: string, level: 'beginner' | 'intermediate' | 'advanced' = 'intermediate'): void {
    if (!id.trim()) throw new Error('Puzzle id cannot be empty');
    currentPuzzleId.value = id;
    difficulty.value = level;
    status.value = 'solving';
    attempts.value = 0;
    hintsUsed.value = 0;
  }

  function recordAttempt(correct: boolean): void {
    if (!isActive.value || status.value !== 'solving') return;
    attempts.value += 1;
    status.value = correct ? 'solved' : 'failed';
  }

  function restoreSession(
    id: string,
    level: 'beginner' | 'intermediate' | 'advanced',
    restoredStatus: 'solving' | 'failed',
    restoredAttempts: number,
    restoredHints: number,
  ): void {
    if (!id.trim()) throw new Error('Puzzle id cannot be empty');
    currentPuzzleId.value = id;
    difficulty.value = level;
    status.value = restoredStatus;
    attempts.value = Math.max(0, Math.floor(restoredAttempts));
    hintsUsed.value = Math.max(0, Math.floor(restoredHints));
  }

  function retry(): void {
    if (!currentPuzzleId.value) return;
    attempts.value += 1;
    status.value = 'solving';
  }

  function useHint(): void {
    if (isActive.value && status.value === 'solving') hintsUsed.value += 1;
  }

  function clear(): void {
    currentPuzzleId.value = null;
    status.value = 'idle';
    attempts.value = 0;
    hintsUsed.value = 0;
  }

  return {
    currentPuzzleId,
    status,
    attempts,
    hintsUsed,
    difficulty,
    isActive,
    isComplete,
    start,
    recordAttempt,
    restoreSession,
    retry,
    useHint,
    clear,
  };
});
