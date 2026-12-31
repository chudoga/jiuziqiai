import { parseFEN, serializeFEN } from './fen';
import { formatNotation } from './notation';
import { cloneSnapshot, positionKey, createInitialSnapshot } from './position';
import {
  canMove,
  canRemove,
  countPieces,
  hasMove,
  isInMill,
  isFlying,
  legalMoves,
  legalRemovals,
  otherColor,
  threatPoints,
} from './rules';
import { deserializeGame, serializeGame } from './serialization';
import { validateSnapshot } from './validation';
import type {
  Color,
  GamePhase,
  GameResult,
  GameSnapshot,
  MoveOption,
  MoveRecord,
  RulesConfig,
} from './types';

interface UndoEntry {
  state: GameSnapshot;
  positionHistory: string[];
  records: MoveRecord[];
}

export class Game {
  private current: GameSnapshot;
  private initial: GameSnapshot;
  private positionKeys: string[];
  private moveRecords: MoveRecord[];
  private undoStack: UndoEntry[];

  constructor(config: Partial<RulesConfig> = {}) {
    this.current = createInitialSnapshot();
    if (config.flyAllowed !== undefined) this.current.flyAllowed = config.flyAllowed;
    if (config.quietLimit !== undefined) this.current.quietLimit = config.quietLimit;
    if (config.timeLimit !== undefined) this.current.timeLimit = config.timeLimit;
    validateSnapshot(this.current);
    this.initial = cloneSnapshot(this.current);
    this.positionKeys = [positionKey(this.current)];
    this.moveRecords = [];
    this.undoStack = [];
  }

  static fromSnapshot(
    snapshot: GameSnapshot,
    positionHistory?: readonly string[],
    records: readonly MoveRecord[] = [],
    initialSnapshot: GameSnapshot = snapshot,
  ): Game {
    validateSnapshot(snapshot);
    validateSnapshot(initialSnapshot);
    const game = new Game({
      flyAllowed: snapshot.flyAllowed,
      quietLimit: snapshot.quietLimit,
      timeLimit: snapshot.timeLimit,
    });
    game.current = cloneSnapshot(snapshot);
    game.initial = cloneSnapshot(initialSnapshot);
    game.positionKeys = positionHistory ? [...positionHistory] : [positionKey(snapshot)];
    if (
      game.positionKeys.length === 0 ||
      game.positionKeys[game.positionKeys.length - 1] !== positionKey(snapshot)
    ) {
      throw new Error('重复局面历史与当前棋局不一致');
    }
    game.moveRecords = records.map((record) => ({ ...record }));
    game.undoStack = [];
    return game;
  }

  static fromFEN(fen: string): Game {
    return Game.fromSnapshot(parseFEN(fen));
  }

  static deserialize(text: string): Game {
    const archive = deserializeGame(text);
    return Game.fromSnapshot(archive.state, archive.positionHistory, archive.records, archive.initialState);
  }

  get snapshot(): GameSnapshot {
    return cloneSnapshot(this.current);
  }

  get initialSnapshot(): GameSnapshot {
    return cloneSnapshot(this.initial);
  }

  get phase(): GamePhase {
    if (this.current.winner !== null || this.current.draw) return 'finished';
    if (this.current.removing) return 'removing';
    return this.current.inHand[this.current.turn] > 0 ? 'placing' : 'moving';
  }

  get isOver(): boolean {
    return this.current.winner !== null || this.current.draw;
  }

  get result(): GameResult | null {
    if (this.current.winner !== null) {
      return {
        type: 'win',
        winner: this.current.winner,
        reason:
          this.current.endReason === 'resignation' || this.current.endReason === 'timeout'
            ? this.current.endReason
            : 'no-legal-moves',
      };
    }
    if (this.current.draw) {
      return {
        type: 'draw',
        reason: this.current.endReason === 'agreement'
          ? 'agreement'
          : this.current.repeated
            ? 'repetition'
            : 'quiet-limit',
      };
    }
    return null;
  }

  get canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  get steps(): number {
    return this.moveRecords.length;
  }

  get records(): MoveRecord[] {
    return this.moveRecords.map((record) => ({ ...record }));
  }

  get positionHistory(): string[] {
    return [...this.positionKeys];
  }

  count(color: Color): number {
    return countPieces(this.current.board, color);
  }

  inMill(point: number): boolean {
    return isInMill(this.current.board, point);
  }

  flying(color: Color): boolean {
    return isFlying(this.current, color);
  }

  canMove(from: number, to: number): boolean {
    return !this.isOver && !this.current.removing && canMove(this.current, this.current.turn, from, to);
  }

  canRemove(point: number): boolean {
    return !this.isOver && this.current.removing && canRemove(this.current.board, this.current.turn, point);
  }

  hasMove(color: Color): boolean {
    return hasMove(this.current, color);
  }

  getLegalMoves(): MoveOption[] {
    return legalMoves(this.current);
  }

  getLegalRemovals(): number[] {
    return legalRemovals(this.current);
  }

  getThreatPoints(color: Color): Set<number> {
    return threatPoints(this.current, color);
  }

  place(to: number): boolean {
    if (
      this.isOver ||
      this.current.removing ||
      this.current.inHand[this.current.turn] <= 0 ||
      !Number.isInteger(to) ||
      to < 0 ||
      to >= 24 ||
      this.current.board[to] !== 0
    ) {
      return false;
    }

    this.saveUndo();
    const player = this.current.turn;
    this.current.board[to] = player;
    this.current.inHand[player] -= 1;
    this.moveRecords.push({ player, kind: 'place', from: null, to, remove: null });
    this.afterPut(to);
    return true;
  }

  move(from: number, to: number): boolean {
    if (this.isOver || this.current.removing || !canMove(this.current, this.current.turn, from, to)) {
      return false;
    }

    this.saveUndo();
    const player = this.current.turn;
    this.current.board[from] = 0;
    this.current.board[to] = player;
    this.current.quietPlies += 1;
    this.moveRecords.push({ player, kind: 'move', from, to, remove: null });
    this.afterPut(to);
    return true;
  }

  remove(point: number): boolean {
    if (!this.canRemove(point)) return false;

    this.saveUndo();
    const victim = this.current.board[point] as Color;
    const captured = this.current.captured[victim];
    if (captured !== null) this.current.captured[victim] = captured + 1;
    this.current.board[point] = 0;
    this.current.removing = false;
    this.current.quietPlies = 0;

    const lastRecord = this.moveRecords[this.moveRecords.length - 1];
    if (lastRecord && lastRecord.remove === null) lastRecord.remove = point;
    this.endTurn();
    return true;
  }

  resign(loser: Color = this.current.turn): boolean {
    if (this.isOver || loser !== this.current.turn) return false;
    this.saveUndo();
    this.current.winner = otherColor(loser);
    this.current.endReason = 'resignation';
    this.current.removing = false;
    return true;
  }

  timeout(loser: Color = this.current.turn): boolean {
    if (this.isOver || loser !== this.current.turn) return false;
    this.saveUndo();
    this.current.winner = otherColor(loser);
    this.current.endReason = 'timeout';
    this.current.removing = false;
    return true;
  }

  agreeDraw(): boolean {
    if (this.isOver) return false;
    this.saveUndo();
    this.current.draw = true;
    this.current.endReason = 'agreement';
    this.current.removing = false;
    return true;
  }

  undo(): boolean {
    const previous = this.undoStack.pop();
    if (!previous) return false;
    this.current = cloneSnapshot(previous.state);
    this.positionKeys = [...previous.positionHistory];
    this.moveRecords = previous.records.map((record) => ({ ...record }));
    return true;
  }

  toFEN(): string {
    return serializeFEN(this.current);
  }

  serialize(): string {
    return serializeGame(this.current, this.positionKeys, this.moveRecords, this.initial);
  }

  notation(): string[] {
    return formatNotation(this.moveRecords, this.result);
  }

  positionKey(): string {
    return positionKey(this.current);
  }

  drawLimit(): number {
    return this.threeVsThree() ? 20 : this.current.quietLimit;
  }

  pliesLeft(): number {
    return this.drawLimit() - this.current.quietPlies;
  }

  drawReason(): string {
    if (this.current.endReason === 'agreement') return '双方同意';
    if (this.current.repeated) return '局面重复 3 次';
    return this.threeVsThree() ? '3 对 3 限步' : '无吃子限步';
  }

  private saveUndo(): void {
    this.undoStack.push({
      state: cloneSnapshot(this.current),
      positionHistory: [...this.positionKeys],
      records: this.moveRecords.map((record) => ({ ...record })),
    });
  }

  private afterPut(point: number): void {
    const opponent = otherColor(this.current.turn);
    if (isInMill(this.current.board, point) && countPieces(this.current.board, opponent) > 0) {
      this.current.removing = true;
      return;
    }
    this.endTurn();
  }

  private endTurn(): void {
    const player = this.current.turn;
    const opponent = otherColor(player);

    if (
      this.current.inHand[opponent] === 0 &&
      (countPieces(this.current.board, opponent) < 3 || !hasMove(this.current, opponent))
    ) {
      this.current.winner = player;
      this.current.endReason = 'no-legal-moves';
      // A terminal move still creates a new current position. Keep the
      // repetition-history tail aligned so the finished game remains serializable.
      this.positionKeys.push(positionKey(this.current));
      return;
    }

    this.current.turn = opponent;
    const key = positionKey(this.current);
    this.positionKeys.push(key);
    const occurrences = this.positionKeys.reduce(
      (count, existing) => count + Number(existing === key),
      0,
    );
    if (occurrences >= 3) {
      this.current.draw = true;
      this.current.repeated = true;
    }
    if (this.current.quietPlies >= this.drawLimit()) this.current.draw = true;
  }

  private threeVsThree(): boolean {
    return (
      this.current.inHand[1] === 0 &&
      this.current.inHand[2] === 0 &&
      countPieces(this.current.board, 1) === 3 &&
      countPieces(this.current.board, 2) === 3
    );
  }
}
