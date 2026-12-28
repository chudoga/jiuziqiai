import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useAnalysisStore } from '../../../src/stores/analysisStore';
import { useEngineRuntimeStore } from '../../../src/stores/engineRuntimeStore';
import { useGameDomainStore, useGameStore } from '../../../src/stores/gameStore';
import { useHomeEngineStore } from '../../../src/stores/homeEngineStore';
import { usePlayStore } from '../../../src/stores/playStore';
import { usePuzzleStore } from '../../../src/stores/puzzleStore';
import { useResearchStore } from '../../../src/stores/researchStore';
import { useWorkspaceStore } from '../../../src/stores/workspaceStore';
import { EngineClient, type WorkerLike } from '../../../src/engine/client';
import type { EngineWorkerRequest, EngineWorkerResponse } from '../../../src/engine/protocol';

class ImmediateWorker implements WorkerLike {
  onmessage: ((event: MessageEvent<EngineWorkerResponse>) => void) | null = null;
  onerror: ((event: ErrorEvent) => void) | null = null;
  onmessageerror: ((event: MessageEvent) => void) | null = null;

  constructor() {
    queueMicrotask(() => {
      this.onmessage?.({ data: { type: 'ready', protocolVersion: 2 } } as MessageEvent<EngineWorkerResponse>);
    });
  }

  postMessage(request: EngineWorkerRequest): void {
    queueMicrotask(() => {
      this.onmessage?.({
        data: {
          type: 'result',
          id: request.id,
          generation: request.generation,
          result: { accepted: true },
        },
      } as MessageEvent<EngineWorkerResponse>);
    });
  }

  terminate(): void {}
}

describe('2.0 Pinia state domains', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('keeps homepage AI preferences isolated from play-session settings', () => {
    const home = useHomeEngineStore();
    const play = usePlayStore();

    expect(play.mode).toBe('ai');
    expect(play.aiMask).toBe(2);
    expect(play.humanColor).toBe('red');
    expect(play.humanColorChoice).toBe('random');

    home.setAiMask(1);
    play.setAiMask(2);
    play.setDifficulty('beginner');
    play.setMode('local-two-player');

    expect(home.aiMask).toBe(1);
    expect(play.aiMask).toBe(0);
    expect(play.difficulty).toBe('beginner');
    expect(play.mode).toBe('local-two-player');

    play.setMode('ai');
    play.setHumanColorChoice('black');
    expect(play.humanColor).toBe('black');
    expect(play.aiMask).toBe(1);
    play.setHumanColorChoice('red');
    expect(play.humanColor).toBe('red');
    expect(play.aiMask).toBe(2);
    play.setHumanColorChoice('random');
    expect(['red', 'black']).toContain(play.humanColor);
    expect([1, 2]).toContain(play.aiMask);
    expect(home.aiMask).toBe(1);
  });

  it('keeps visual analysis mode off while live analysis remains enabled', () => {
    const analysis = useAnalysisStore();

    expect(analysis.enabled).toBe(false);
    expect(analysis.liveAnalysisEnabled).toBe(true);
    expect(analysis.multiPV).toBe(3);

    analysis.setAnalyzing(true);
    analysis.setEnabled(true);
    analysis.setEnabled(false);
    expect(analysis.enabled).toBe(false);
    expect(analysis.isAnalyzing).toBe(true);

    analysis.setLiveAnalysisEnabled(false);
    expect(analysis.liveAnalysisEnabled).toBe(false);
    expect(analysis.isAnalyzing).toBe(false);

    analysis.setLiveAnalysisEnabled(true);
    analysis.setMultiPV(5);
    analysis.setDepth(12);
    analysis.setTimeBudget(2500);

    expect(() => analysis.setMultiPV(6)).toThrow(RangeError);
    expect(() => analysis.setDepth(0)).toThrow(RangeError);
    expect(() => analysis.setTimeBudget(50)).toThrow(RangeError);
  });

  it('routes game mutations through the Game aggregate and publishes fresh snapshots', () => {
    const game = useGameStore();
    const initialRevision = game.revision;

    expect(game.phase).toBe('placing');
    expect(game.place(0)).toBe(true);
    expect(game.snapshot.board[0]).toBe(1);
    expect(game.snapshot.turn).toBe(2);
    expect(game.revision).toBe(initialRevision + 1);
    expect(game.canUndo).toBe(true);

    expect(game.undo()).toBe(true);
    expect(game.snapshot.board[0]).toBe(0);
    expect(game.snapshot.turn).toBe(1);
    expect(game.canUndo).toBe(false);
  });


  it('isolates board positions across analysis, play, puzzle, editor and research domains', () => {
    const analysis = useGameDomainStore('analysis');
    const play = useGameDomainStore('play');
    const puzzle = useGameDomainStore('puzzle');
    const editor = useGameDomainStore('editor');
    const research = useGameDomainStore('research');

    analysis.place(0);
    play.place(1);
    puzzle.place(2);
    editor.place(3);
    research.place(4);

    expect(analysis.snapshot.board[0]).toBe(1);
    expect(play.snapshot.board[1]).toBe(1);
    expect(puzzle.snapshot.board[2]).toBe(1);
    expect(editor.snapshot.board[3]).toBe(1);
    expect(research.snapshot.board[4]).toBe(1);

    expect(play.snapshot.board[0]).toBe(0);
    expect(puzzle.snapshot.board[0]).toBe(0);
    expect(editor.snapshot.board[0]).toBe(0);
    expect(research.snapshot.board[0]).toBe(0);

    play.newGame();
    expect(play.snapshot.board.every((cell) => cell === 0)).toBe(true);
    expect(analysis.snapshot.board[0]).toBe(1);
    expect(puzzle.snapshot.board[2]).toBe(1);
  });

  it('loads and exports only the new 2.0 save format', () => {
    const game = useGameStore();
    game.place(0);
    game.place(8);
    const serialized = game.serialize();
    const fen = game.toFEN();

    game.newGame();
    expect(game.snapshot.board.every((cell) => cell === 0)).toBe(true);
    game.loadSerialized(serialized);
    expect(game.toFEN()).toBe(fen);

    expect(() => game.loadSerialized('legacy|archive|data')).toThrow();
  });

  it('tracks puzzle attempts, retries, hints and completion', () => {
    const puzzle = usePuzzleStore();
    puzzle.start('puzzle-001', 'advanced');
    puzzle.useHint();
    puzzle.recordAttempt(false);

    expect(puzzle.status).toBe('failed');
    expect(puzzle.attempts).toBe(1);
    expect(puzzle.hintsUsed).toBe(1);

    puzzle.retry();
    puzzle.recordAttempt(true);
    expect(puzzle.isComplete).toBe(true);
    expect(puzzle.attempts).toBe(3);
  });

  it('restores an interrupted puzzle session without losing attempt and hint counts', () => {
    const puzzle = usePuzzleStore();
    puzzle.restoreSession('puzzle-002', 'intermediate', 'failed', 4, 2);

    expect(puzzle.currentPuzzleId).toBe('puzzle-002');
    expect(puzzle.difficulty).toBe('intermediate');
    expect(puzzle.status).toBe('failed');
    expect(puzzle.attempts).toBe(4);
    expect(puzzle.hintsUsed).toBe(2);
  });

  it('manages research branches without mixing workspace navigation state', () => {
    const research = useResearchStore();
    const workspace = useWorkspaceStore();

    research.open('research-001', 'Opening study');
    research.createBranch('main', 'Main line', null);
    research.createBranch('variation-a', 'Variation A', 'main');
    research.renameBranch('variation-a', 'Alternative A');
    workspace.setActivePage('research');
    workspace.openDialog('branch-settings');

    expect(research.activeBranch?.name).toBe('Alternative A');
    expect(research.isDirty).toBe(true);
    expect(workspace.activePage).toBe('research');
    expect(workspace.activeDialog).toBe('branch-settings');
    expect(research.researchId).toBe('research-001');
  });

  it('binds the shared EngineClient and reflects worker task lifecycle', async () => {
    const runtime = useEngineRuntimeStore();
    const client = new EngineClient({ workerFactory: () => new ImmediateWorker() });
    runtime.bindClient(client);

    const task = runtime.submit({
      type: 'puzzle',
      kind: 'winning',
      own: 3,
      opponent: 7,
      movesLeft: 2,
    });

    expect(runtime.status).toBe('running');
    await expect(task.promise).resolves.toEqual({ accepted: true });
    expect(runtime.status).toBe('ready');
    expect(runtime.activeTaskId).toBeNull();
    client.dispose();
  });

  it('starts on the analysis workspace without forcing analysis mode on', () => {
    const workspace = useWorkspaceStore();
    const analysis = useAnalysisStore();

    expect(workspace.activePage).toBe('analysis');
    expect(workspace.leftRailCollapsed).toBe(false);
    expect(analysis.enabled).toBe(false);
  });
});
