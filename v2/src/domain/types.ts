export type Color = 1 | 2;
export type Cell = 0 | Color;
export type PlayerCounts<T> = [0, T, T];
export type EndReason = 'none' | 'resignation' | 'agreement' | 'timeout' | 'no-legal-moves';

export interface Position {
  board: Cell[];
  inHand: PlayerCounts<number>;
  captured: PlayerCounts<number | null>;
  turn: Color;
  removing: boolean;
  flyAllowed: boolean;
}

export interface GameSnapshot extends Position {
  winner: Color | null;
  quietPlies: number;
  draw: boolean;
  repeated: boolean;
  endReason: EndReason;
  quietLimit: number;
  timeLimit: number;
}

export type GamePhase = 'placing' | 'moving' | 'removing' | 'finished';

export type GameResult =
  | { type: 'win'; winner: Color; reason: 'resignation' | 'timeout' | 'no-legal-moves' }
  | { type: 'draw'; reason: 'agreement' | 'repetition' | 'quiet-limit' };

export interface MoveOption {
  from: number | null;
  to: number;
}

export interface MoveRecord extends MoveOption {
  player: Color;
  remove: number | null;
  kind: 'place' | 'move';
}

export interface RulesConfig {
  flyAllowed: boolean;
  quietLimit: number;
  timeLimit: number;
}

export interface SerializedGameBase {
  format: 'jiuziqi-v2-game';
  state: GameSnapshot;
  positionHistory: string[];
  records: MoveRecord[];
}

export interface SerializedGameV1 extends SerializedGameBase {
  schemaVersion: 1;
}

export interface SerializedGame extends SerializedGameBase {
  schemaVersion: 2;
  initialState: GameSnapshot;
}

export type SerializedGameInput = SerializedGame | SerializedGameV1;
