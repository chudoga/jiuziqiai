import type { GameResult, MoveRecord } from '../domain/types';

export interface GameSaveRecord {
  id: string;
  name: string;
  format: 'jiuziqi-v2-game';
  schemaVersion: 1;
  serialized: string;
  createdAt: number;
  updatedAt: number;
}

export interface MatchRecord {
  id: string;
  startedAt: number;
  finishedAt: number | null;
  result: GameResult | null;
  moves: MoveRecord[];
  mode?: 'ai' | 'local-two-player';
  difficulty?: 'beginner' | 'novice' | 'intermediate' | 'advanced' | 'master';
  humanColor?: 'red' | 'black';
  winnerPiecesRemaining?: number | null;
  winnerPiecesLost?: number | null;
}

export interface PuzzleRecord {
  id: string;
  title: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  fen: string;
  solution: MoveRecord[];
  updatedAt: number;
}

export interface ResearchBranchRecord {
  id: string;
  researchId: string;
  name: string;
  parentId: string | null;
  serialized: string;
  createdAt: number;
  updatedAt: number;
}

export interface ResearchWorkspaceRecord {
  id: string;
  name: string;
  mainlineSerialized: string;
  activeSerialized: string;
  anchorSerialized: string | null;
  anchorIndex: number;
  activeBranchId: string | null;
  mode: 'browse' | 'edit';
  createdAt: number;
  updatedAt: number;
}

export interface ResearchArchivePayload {
  format: 'jiuziqi-v2-research';
  schemaVersion: 1;
  createdAt: number;
  workspace: ResearchWorkspaceRecord;
  branches: ResearchBranchRecord[];
}

export interface SettingRecord {
  key: string;
  value: unknown;
  updatedAt: number;
}

export interface MetadataRecord {
  key: string;
  value: unknown;
}

export interface ArchiveRecord {
  id: string;
  name: string;
  createdAt: number;
  backup: BackupPayload;
}

export interface BackupStores {
  games: GameSaveRecord[];
  records: MatchRecord[];
  puzzles: PuzzleRecord[];
  branches: ResearchBranchRecord[];
  settings: SettingRecord[];
  metadata: MetadataRecord[];
}

export interface BackupPayload {
  format: 'jiuziqi-v2-backup';
  schemaVersion: 1;
  createdAt: number;
  stores: BackupStores;
}

export interface StoreRecordMap {
  games: GameSaveRecord;
  records: MatchRecord;
  puzzles: PuzzleRecord;
  archives: ArchiveRecord;
  branches: ResearchBranchRecord;
  settings: SettingRecord;
  metadata: MetadataRecord;
}

export type StoreName = keyof StoreRecordMap;
export type BackupStoreName = keyof BackupStores;
