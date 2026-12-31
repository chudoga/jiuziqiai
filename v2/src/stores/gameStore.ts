import { computed, markRaw, ref, shallowRef } from 'vue';
import { defineStore } from 'pinia';
import { Game } from '../domain/game';
import type { Color, GamePhase, GameResult, GameSnapshot, MoveOption, RulesConfig } from '../domain/types';
import { readUiPreferences } from '../services/uiPreferences';

function rulesWithPreferences(config: Partial<RulesConfig> = {}): Partial<RulesConfig> {
  const preferences = readUiPreferences();
  return {
    ...config,
    flyAllowed: config.flyAllowed ?? preferences.flyAllowed,
    quietLimit: config.quietLimit ?? preferences.quietLimit,
    timeLimit: config.timeLimit ?? preferences.timeLimit,
  };
}

function createGameState() {
  let game: Game = markRaw(new Game(rulesWithPreferences()));
  const snapshot = shallowRef<GameSnapshot>(game.snapshot);
  const revision = ref(0);
  const canUndo = ref(game.canUndo);
  const steps = ref(game.steps);

  function publish(): void {
    snapshot.value = game.snapshot;
    canUndo.value = game.canUndo;
    steps.value = game.steps;
    revision.value += 1;
  }

  function apply(action: () => boolean): boolean {
    const changed = action();
    if (changed) publish();
    return changed;
  }

  const phase = computed<GamePhase>(() => {
    const state = snapshot.value;
    if (state.winner !== null || state.draw) return 'finished';
    if (state.removing) return 'removing';
    return state.inHand[state.turn] > 0 ? 'placing' : 'moving';
  });

  const result = computed<GameResult | null>(() => {
    const state = snapshot.value;
    if (state.winner !== null) {
      return {
        type: 'win',
        winner: state.winner,
        reason:
          state.endReason === 'resignation' || state.endReason === 'timeout'
            ? state.endReason
            : 'no-legal-moves',
      };
    }
    if (state.draw) {
      return {
        type: 'draw',
        reason:
          state.endReason === 'agreement'
            ? 'agreement'
            : state.repeated
              ? 'repetition'
              : 'quiet-limit',
      };
    }
    return null;
  });

  const isOver = computed(() => snapshot.value.winner !== null || snapshot.value.draw);

  function newGame(config: Partial<RulesConfig> = {}): void {
    game = markRaw(new Game(rulesWithPreferences(config)));
    publish();
  }

  function loadFEN(fen: string): void {
    game = markRaw(Game.fromFEN(fen));
    publish();
  }

  function loadSerialized(serialized: string): void {
    game = markRaw(Game.deserialize(serialized));
    publish();
  }

  function loadSnapshot(next: GameSnapshot): void {
    game = markRaw(Game.fromSnapshot(next));
    publish();
  }

  function place(point: number): boolean {
    return apply(() => game.place(point));
  }

  function move(from: number, to: number): boolean {
    return apply(() => game.move(from, to));
  }

  function remove(point: number): boolean {
    return apply(() => game.remove(point));
  }

  function undo(): boolean {
    return apply(() => game.undo());
  }

  function resign(loser: Color = snapshot.value.turn): boolean {
    return apply(() => game.resign(loser));
  }

  function timeout(loser: Color = snapshot.value.turn): boolean {
    return apply(() => game.timeout(loser));
  }

  function agreeDraw(): boolean {
    return apply(() => game.agreeDraw());
  }

  function getLegalMoves(): MoveOption[] {
    return game.getLegalMoves();
  }

  function getLegalRemovals(): number[] {
    return game.getLegalRemovals();
  }

  function getThreatPoints(color: Color): number[] {
    return [...game.getThreatPoints(color)];
  }

  function countPieces(color: Color): number {
    return game.count(color);
  }

  function canMove(from: number, to: number): boolean {
    return game.canMove(from, to);
  }

  function canRemove(point: number): boolean {
    return game.canRemove(point);
  }

  function toFEN(): string {
    return game.toFEN();
  }

  function serialize(): string {
    return game.serialize();
  }

  function getPositionKey(): string {
    return game.positionKey();
  }

  return {
    snapshot,
    revision,
    phase,
    result,
    isOver,
    canUndo,
    steps,
    newGame,
    loadFEN,
    loadSerialized,
    loadSnapshot,
    place,
    move,
    remove,
    undo,
    resign,
    timeout,
    agreeDraw,
    getLegalMoves,
    getLegalRemovals,
    getThreatPoints,
    countPieces,
    canMove,
    canRemove,
    toFEN,
    serialize,
    getPositionKey,
  };
}


export type GameDomain = 'analysis' | 'play' | 'puzzle' | 'editor' | 'research';

const gameStores = {
  analysis: defineStore('game-analysis', createGameState),
  play: defineStore('game-play', createGameState),
  puzzle: defineStore('game-puzzle', createGameState),
  editor: defineStore('game-editor', createGameState),
  research: defineStore('game-research', createGameState),
};

export function useGameDomainStore(domain: GameDomain) {
  return gameStores[domain]();
}

// Backward-compatible name for callers that belong to the analysis workspace.
export function useGameStore() {
  return useGameDomainStore('analysis');
}
