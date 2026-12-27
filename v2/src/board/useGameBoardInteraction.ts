import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useGameDomainStore, type GameDomain } from '../stores/gameStore';
import { AudioService } from '../services/audio';

export function useGameBoardInteraction(domain: GameDomain = 'analysis') {
  const game = useGameDomainStore(domain);
  const { snapshot, phase, revision } = storeToRefs(game);
  const selectedPoint = ref<number | null>(null);

  const legalMoves = computed(() => {
    if (phase.value === 'placing') return game.getLegalMoves();
    if (phase.value === 'moving' && selectedPoint.value !== null) {
      return game.getLegalMoves().filter((move) => move.from === selectedPoint.value);
    }
    return [];
  });

  const legalRemovals = computed(() =>
    phase.value === 'removing' ? game.getLegalRemovals() : [],
  );

  const threatPoints = computed(() => game.getThreatPoints(snapshot.value.turn));

  function handlePointClick(point: number): void {
    if (phase.value === 'finished') return;

    if (phase.value === 'placing') {
      game.place(point);
      return;
    }

    if (phase.value === 'removing') {
      game.remove(point);
      return;
    }

    if (selectedPoint.value === null) {
      if (snapshot.value.board[point] === snapshot.value.turn) selectedPoint.value = point;
      return;
    }

    if (selectedPoint.value === point) {
      selectedPoint.value = null;
      return;
    }

    if (game.move(selectedPoint.value, point)) {
      selectedPoint.value = null;
      return;
    }

    selectedPoint.value =
      snapshot.value.board[point] === snapshot.value.turn ? point : null;
  }

  function clearSelection(): void {
    selectedPoint.value = null;
  }

  let previousSnapshot = snapshot.value;
  watch(revision, () => {
    const next = snapshot.value;
    const previousPieces = previousSnapshot.board.filter((cell) => cell !== 0).length;
    const nextPieces = next.board.filter((cell) => cell !== 0).length;
    if (previousSnapshot.winner === null && next.winner !== null) {
      AudioService.playEffect('win');
    } else if (nextPieces < previousPieces) {
      AudioService.playEffect('capture');
    } else if (nextPieces > previousPieces) {
      AudioService.playEffect('place');
    }
    AudioService.vibrate();
    previousSnapshot = next;
    clearSelection();
  });

  return {
    game,
    snapshot,
    phase,
    selectedPoint,
    legalMoves,
    legalRemovals,
    threatPoints,
    handlePointClick,
    clearSelection,
  };
}
