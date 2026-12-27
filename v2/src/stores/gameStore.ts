import { computed, markRaw, ref, shallowRef } from 'vue';
import { defineStore } from 'pinia';
import { Game } from '../domain/game';
import type { Color, GamePhase, GameResult, GameSnapshot, MoveOption, RulesConfig } from '../domain/types';

export const useGameStore = defineStore('game', () => {
  let game: Game = markRaw(new Game());
  const snapshot = shallowRef<GameSnapshot>(game.snapshot);
  const revision = ref(0);

  function publish(): void {
    snapshot.value = game.snapshot;
    revision.value += 1;
  }

  function apply(action: () => boolean): boolean {
    const changed = action();
    if (changed) publish();
    return changed;
  }

  const phase = computed<GamePhase>(() => {
    revision.value;
    return game.phase;
  });
  const result = computed<GameResult | null>(() => {
    revision.value;
    return game.result;
  });
  const isOver = computed(() => {
    revision.value;
    return game.isOver;
  });
  const canUndo = computed(() => {
    revision.value;
    return game.canUndo;
  });
  const steps = computed(() => {
    revision.value;
    return game.steps;
  });

  function newGame(config: Partial<RulesConfig> = {}): void {
    game = markRaw(new Game(config));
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
});
