import { onBeforeUnmount, ref, watch, type ComputedRef } from 'vue';
import { storeToRefs } from 'pinia';
import { useGameDomainStore, type GameDomain } from '../stores/gameStore';
import { useEngineRuntimeStore } from '../stores/engineRuntimeStore';
import type { EngineMove } from './search';
import type { TaskHandle } from './client';

export function useAutoEngineTurn(
  shouldMove: ComputedRef<boolean>,
  level: ComputedRef<number>,
  domain: GameDomain = 'analysis',
) {
  const game = useGameDomainStore(domain);
  const runtime = useEngineRuntimeStore();
  const { revision } = storeToRefs(game);
  const isThinking = ref(false);
  const error = ref<string | null>(null);
  const retryToken = ref(0);
  let currentTask: TaskHandle<EngineMove | null> | null = null;
  let taskRevision = -1;
  let taskLevel = -1;

  function cancelCurrent(): void {
    const task = currentTask;
    currentTask = null;
    taskRevision = -1;
    taskLevel = -1;
    isThinking.value = false;
    if (task) runtime.cancel(task.id);
  }

  function applyMove(move: EngineMove): boolean {
    if (move.from < 0 && move.to < 0 && move.remove >= 0) {
      return game.remove(move.remove);
    }

    const moved = move.from < 0 ? game.place(move.to) : game.move(move.from, move.to);
    if (!moved) return false;
    return move.remove < 0 ? true : game.remove(move.remove);
  }

  function schedule(): void {
    if (!shouldMove.value || game.isOver) {
      cancelCurrent();
      return;
    }
    if (
      currentTask &&
      taskRevision === revision.value &&
      taskLevel === level.value
    ) {
      return;
    }

    cancelCurrent();
    error.value = null;
    const expectedRevision = revision.value;
    const expectedLevel = level.value;
    const task = runtime.submit<EngineMove | null>({
      type: 'ai',
      save: game.serialize(),
      level: expectedLevel,
    });
    currentTask = task;
    taskRevision = expectedRevision;
    taskLevel = expectedLevel;
    isThinking.value = true;

    void task.promise
      .then((move) => {
        if (currentTask?.id !== task.id) return;
        currentTask = null;
        taskRevision = -1;
        taskLevel = -1;
        isThinking.value = false;
        if (game.revision !== expectedRevision || !shouldMove.value) return;
        if (!move) {
          error.value = '引擎没有返回合法着法';
          return;
        }
        if (!applyMove(move)) error.value = '引擎返回的着法未能通过规则校验';
      })
      .catch((reason: unknown) => {
        if (currentTask?.id !== task.id) return;
        currentTask = null;
        taskRevision = -1;
        taskLevel = -1;
        isThinking.value = false;
        if (reason instanceof Error && reason.name === 'AbortError') return;
        error.value = reason instanceof Error ? reason.message : String(reason);
      });
  }

  const stop = watch(
    [shouldMove, level, revision, retryToken],
    schedule,
    { immediate: true },
  );

  function retry(): void {
    error.value = null;
    retryToken.value += 1;
  }

  onBeforeUnmount(() => {
    stop();
    cancelCurrent();
  });

  return { isThinking, error, retry, cancel: cancelCurrent };
}
