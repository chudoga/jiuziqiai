<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { Game } from '../../domain/game';
import { otherColor } from '../../domain/rules';
import { toBitboards } from '../../engine/bitboard';
import { AlphaBetaEngine } from '../../engine/search';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { useAnalysisStore } from '../../stores/analysisStore';
import { useHomeEngineStore } from '../../stores/homeEngineStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useGameDomainStore } from '../../stores/gameStore';
import { useEngineRuntimeStore } from '../../stores/engineRuntimeStore';
import { useAutoEngineTurn } from '../../engine/useAutoEngineTurn';
import type { AnalysisLine, EngineMove } from '../../engine/search';
import type { TaskHandle } from '../../engine/client';
import { useUiPreferences } from '../../services/uiPreferences';
import { DEFAULT_LAYOUT, useAnalysisMobileTab, useLayoutPreferences } from '../../services/layoutPreferences';
import { useGamePersistence } from '../../services/useGamePersistence';
import { useStorageDatabase } from '../../storage/injection';
import { SettingsRepository } from '../../storage/repositories';
import { confirmDialog, requestTextDialog, showToast } from '../../services/feedback';
import { shouldIgnoreWorkspaceShortcut } from '../../services/keyboardShortcuts';

const router = useRouter();
const route = useRoute();
const researchGame = useGameDomainStore('research');
const { game, snapshot, phase, selectedPoint, legalMoves, legalRemovals, threatPoints, handlePointClick } =
  useGameBoardInteraction();
const homeEngine = useHomeEngineStore();
const analysis = useAnalysisStore();
const workspace = useWorkspaceStore();
const runtime = useEngineRuntimeStore();
const { aiMask } = storeToRefs(homeEngine);
const {
  enabled,
  liveAnalysisEnabled,
  showArrows,
  multiPV,
  depth,
  timeBudgetMs,
  isAnalyzing,
  lines,
} = storeToRefs(analysis);
const { boardFlipped } = storeToRefs(workspace);
const { preferences } = useUiPreferences();
const { saveName, saveMessage, savedGameId, saving, saveCurrentGame, openSavedReplay } = useGamePersistence('分析棋局');
const analysisSettingsRepository = new SettingsRepository(useStorageDatabase());
const ANALYSIS_RECOVERY_KEY = 'jiuziqi.v2.analysis-recovery';
let analysisRecoveryQueue = Promise.resolve();
const visibleThreatPoints = computed(() => preferences.value.threatWarning ? threatPoints.value : []);
const { status: engineStatus, lastError: engineError } = storeToRefs(runtime);
const { revision } = storeToRefs(game);
const { activeTab: activePanel } = useAnalysisMobileTab();
const activeLineIndex = ref(0);
const hoveredCandidateIndex = ref<number | null>(null);
const { layout } = useLayoutPreferences();
const layoutOpen = ref(false);
const layoutAnchor = ref<globalThis.HTMLElement | null>(null);
const alignOptions = [
  { value: 'left', label: '靠左' },
  { value: 'center', label: '居中' },
  { value: 'right', label: '靠右' },
] as const;
const panelOptions = [
  { key: 'showEngine', label: '引擎' },
  { key: 'showChart', label: '局势图' },
  { key: 'showNotation', label: '棋谱' },
] as const;
const analysisLayoutElement = ref<globalThis.HTMLElement | null>(null);
interface ActiveWorkspaceResize {
  side: 'analysis' | 'engine';
  pointerId: number;
  startX: number;
  startWidth: number;
  value: number;
}
const activeWorkspaceResize = ref<ActiveWorkspaceResize | null>(null);
function workspaceResizeValue(side: ActiveWorkspaceResize['side']): number {
  if (activeWorkspaceResize.value?.side === side) return Math.round(activeWorkspaceResize.value.value);
  return side === 'analysis' ? layout.value.analysisPanelWidth : layout.value.enginePanelWidth;
}
function clampWorkspacePanelWidth(side: ActiveWorkspaceResize['side'], requested: number): number {
  const min = side === 'analysis' ? 180 : 220;
  const max = side === 'analysis' ? 360 : 380;
  const otherVisible = side === 'analysis' ? layout.value.showEngine : showSidePanel.value;
  const otherWidth = side === 'analysis' ? layout.value.enginePanelWidth : layout.value.analysisPanelWidth;
  const containerWidth = analysisLayoutElement.value?.clientWidth ?? globalThis.innerWidth;
  const maxByBoard = containerWidth - 320 - 24 - (otherVisible ? otherWidth + 12 : 0);
  return Math.max(min, Math.min(max, Math.max(min, maxByBoard), requested));
}
function beginWorkspaceResize(side: ActiveWorkspaceResize['side'], event: PointerEvent): void {
  if (event.button !== 0 || globalThis.matchMedia('(max-width: 1160px)').matches) return;
  const startWidth = workspaceResizeValue(side);
  activeWorkspaceResize.value = {
    side,
    pointerId: event.pointerId,
    startX: event.clientX,
    startWidth,
    value: startWidth,
  };
  (event.currentTarget as globalThis.HTMLElement).setPointerCapture?.(event.pointerId);
  globalThis.document.body.classList.add('workspace-resizing');
  event.preventDefault();
}
function updateWorkspaceResize(event: PointerEvent): void {
  const active = activeWorkspaceResize.value;
  if (!active || active.pointerId !== event.pointerId) return;
  const delta = event.clientX - active.startX;
  active.value = clampWorkspacePanelWidth(active.side, active.startWidth + (active.side === 'analysis' ? delta : -delta));
}
function finishWorkspaceResize(event: PointerEvent): void {
  const active = activeWorkspaceResize.value;
  if (!active || active.pointerId !== event.pointerId) return;
  if (active.side === 'analysis') layout.value.analysisPanelWidth = Math.round(active.value);
  else layout.value.enginePanelWidth = Math.round(active.value);
  activeWorkspaceResize.value = null;
  globalThis.document.body.classList.remove('workspace-resizing');
}
function handleWorkspaceResizeKey(side: ActiveWorkspaceResize['side'], event: KeyboardEvent): void {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  const delta = event.key === 'ArrowRight' ? 16 : -16;
  const next = clampWorkspacePanelWidth(side, workspaceResizeValue(side) + (side === 'analysis' ? delta : -delta));
  if (side === 'analysis') layout.value.analysisPanelWidth = next;
  else layout.value.enginePanelWidth = next;
}
function resetLayout(): void {
  activeWorkspaceResize.value = null;
  globalThis.document.body.classList.remove('workspace-resizing');
  layout.value = { ...DEFAULT_LAYOUT };
}
function closeLayoutOnOutsideClick(event: PointerEvent): void {
  if (layoutOpen.value && !layoutAnchor.value?.contains(event.target as globalThis.Node)) layoutOpen.value = false;
}
const showSidePanel = computed(() => layout.value.showNotation || layout.value.showChart);
const availableMobilePanels = computed(() => {
  const panels: ('notation' | 'chart' | 'engine')[] = [];
  if (layout.value.showNotation) panels.push('notation');
  if (layout.value.showChart) panels.push('chart');
  if (layout.value.showEngine) panels.push('engine');
  return panels;
});
watch(availableMobilePanels, (available) => {
  if (available.length > 0 && !available.includes(activePanel.value)) {
    const fallbackPanel = available[0];
    if (fallbackPanel) activePanel.value = fallbackPanel;
  }
}, { immediate: true });
const moveNowMessage = ref('');
const historyArchive = ref<string | null>(null);

function persistAnalysisRecovery(): void {
  if (historyArchive.value) return;
  const serialized = game.serialize();
  try {
    globalThis.localStorage.setItem(ANALYSIS_RECOVERY_KEY, serialized);
  } catch {
    // IndexedDB remains the asynchronous recovery source when localStorage is unavailable.
  }
  analysisRecoveryQueue = analysisRecoveryQueue
    .then(() => analysisSettingsRepository.set('analysis-recovery', serialized))
    .catch(() => {
      // The synchronous localStorage copy is still available if IndexedDB is blocked.
    });
}

async function restoreAnalysisRecovery(): Promise<void> {
  if (game.steps > 0) return;
  const restore = (serialized: string): boolean => {
    try {
      Game.deserialize(serialized);
      game.loadSerialized(serialized);
      try {
        globalThis.localStorage.setItem(ANALYSIS_RECOVERY_KEY, serialized);
      } catch {
        // The IndexedDB copy remains available.
      }
      return true;
    } catch {
      return false;
    }
  };

  let localSerialized: string | null = null;
  try {
    localSerialized = globalThis.localStorage.getItem(ANALYSIS_RECOVERY_KEY);
  } catch {
    // Fall back to IndexedDB.
  }
  if (localSerialized && restore(localSerialized)) return;
  if (localSerialized) {
    try {
      globalThis.localStorage.removeItem(ANALYSIS_RECOVERY_KEY);
    } catch {
      // Ignore unavailable storage.
    }
  }

  try {
    const mirrored = await analysisSettingsRepository.get<string | null>('analysis-recovery', null);
    if (mirrored) restore(mirrored);
  } catch {
    // A fresh analysis board remains usable when recovery storage is unavailable.
  }
}

function handleAnalysisPageHide(): void {
  persistAnalysisRecovery();
}
function handleAnalysisVisibilityChange(): void {
  if (globalThis.document.visibilityState === 'hidden') persistAnalysisRecovery();
}
const stopAnalysisRecoveryWatch = watch(revision, persistAnalysisRecovery);
const historyCursor = ref<number | null>(null);
const moveRecords = computed(() => {
  const turn = snapshot.value.turn;
  return turn === 1 || turn === 2
    ? Game.deserialize(historyArchive.value ?? game.serialize()).records
    : [];
});
const lastMovePoint = computed(() => {
  const index = historyCursor.value ?? moveRecords.value.length - 1;
  return index >= 0 ? moveRecords.value[index]?.to ?? null : null;
});
const moveRows = computed(() => {
  const records = moveRecords.value;
  return Array.from({ length: Math.ceil(records.length / 2) }, (_, index) => ({
    number: index + 1,
    red: records[index * 2],
    redIndex: index * 2,
    black: records[index * 2 + 1] ?? null,
    blackIndex: index * 2 + 1,
  }));
});
const evaluationHistory = computed(() => {
  const turn = snapshot.value.turn;
  if (turn !== 1 && turn !== 2) return [];
  const fullGame = Game.deserialize(historyArchive.value ?? game.serialize());
  const replay = Game.fromSnapshot(fullGame.initialSnapshot);
  const engine = new AlphaBetaEngine(5, replay.snapshot.flyAllowed);
  const evaluateRed = (): number => {
    const state = replay.snapshot;
    const { own, opponent } = toBitboards(state.board, state.turn);
    const score = engine.evaluate(
      own,
      opponent,
      state.inHand[state.turn],
      state.inHand[otherColor(state.turn)],
    );
    return state.turn === 1 ? score : -score;
  };
  const scores = [evaluateRed()];
  for (const record of fullGame.records) {
    const moved = record.kind === 'place'
      ? replay.place(record.to)
      : replay.move(record.from ?? -1, record.to);
    if (!moved || (record.remove !== null && !replay.remove(record.remove))) break;
    scores.push(evaluateRed());
  }
  return scores;
});
const evaluationPlotPoints = computed(() => {
  const scores = evaluationHistory.value;
  const maxAbs = Math.max(100, ...scores.map((score) => Math.abs(score)));
  return scores.map((score, index) => ({
    index,
    score,
    x: scores.length < 2 ? 130 : 22 + (index * 216) / (scores.length - 1),
    y: 50 - (score / maxAbs) * 30,
    hitRadius: Math.min(18, Math.max(7, (244 / Math.max(1, scores.length - 1)) * 0.42)),
  }));
});
const evaluationPolyline = computed(() =>
  evaluationPlotPoints.value.map((point) => point.x + ',' + point.y).join(' '),
);
const hoveredEvaluationPoint = ref<{ index: number; score: number } | null>(null);
const selectedLine = computed(() => lines.value[activeLineIndex.value] ?? lines.value[0] ?? null);
const evaluationPercentage = computed(() => {
  const score = selectedLine.value?.score ?? 0;
  return Math.max(2, Math.min(98, Math.round(50 + Math.tanh(score / 250) * 48)));
});
const evaluationLabel = computed(() => {
  if (!selectedLine.value) return '等待分析';
  const score = selectedLine.value.score;
  if (score >= 900_000) return '红方胜势';
  if (score <= -900_000) return '黑方胜势';
  if (Math.abs(score) < 25) return '均势';
  return (score > 0 ? '红方优势 ' : '黑方优势 ') + formatScore(score);
});

const phaseLabel = computed(() => {
  if (phase.value === 'placing') return '摆子阶段';
  if (phase.value === 'moving') return '移动阶段';
  if (phase.value === 'removing') return '吃子阶段';
  return '本局结束';
});
const turnLabel = computed(() => (snapshot.value.turn === 1 ? '红方行棋' : '黑方行棋'));
const faceToFaceMessage = computed(() =>
  preferences.value.faceToFace && aiMask.value === 0 && !historyArchive.value && !game.isOver
    ? '请对面的玩家观看棋盘，轮到' + (snapshot.value.turn === 1 ? '红方' : '黑方') + '了！'
    : '',
);
const redPieces = computed(() => snapshot.value.board.filter((cell) => cell === 1).length);
const blackPieces = computed(() => snapshot.value.board.filter((cell) => cell === 2).length);
const shouldHomeMove = computed(
  () => !historyArchive.value && !game.isOver && Boolean(aiMask.value & (snapshot.value.turn === 1 ? 1 : 2)),
);
const masterLevel = computed(() => 4);
const { isThinking: homeIsThinking, error: homeEngineError, retry: retryHomeEngine } =
  useAutoEngineTurn(shouldHomeMove, masterLevel);
const arrows = computed(() =>
  showArrows.value && enabled.value
    ? (selectedLine.value?.pv ?? [])
        .filter((move) => move.from >= 0 && move.to >= 0)
        .map((move) => ({ from: move.from, to: move.to }))
    : [],
);
const previewMove = computed(() => {
  if (!enabled.value || hoveredCandidateIndex.value === null) return null;
  return lines.value[hoveredCandidateIndex.value]?.pv[0] ?? null;
});

let analysisTask: TaskHandle<AnalysisLine[]> | null = null;
const moveTask = ref<TaskHandle<EngineMove | null> | null>(null);
const isMovePending = computed(() => moveTask.value !== null);

function toggleAnalysisMode(): void {
  const nextEnabled = !enabled.value;
  analysis.setEnabled(nextEnabled);
  if (nextEnabled) runAnalysis();
  else {
    cancelAnalysis();
    analysis.clear();
  }
}

function cancelAnalysis(): void {
  const task = analysisTask;
  analysisTask = null;
  if (task) runtime.cancel(task.id);
  analysis.setAnalyzing(false);
}

function retryAnalysis(): void {
  runtime.lastError = null;
  analysis.setLines([], false);
  runAnalysis();
}

function runAnalysis(): void {
  cancelAnalysis();
  if (!liveAnalysisEnabled.value || game.isOver) {
    analysis.clear();
    activeLineIndex.value = 0;
    return;
  }

  const expectedRevision = revision.value;
  analysis.setAnalyzing(true);
  const task = runtime.submit<AnalysisLine[]>(
    {
      type: 'multipv',
      save: game.serialize(),
      depth: depth.value,
      millis: timeBudgetMs.value,
      multiPV: multiPV.value,
    },
    {
      onProgress: (progress) => {
        if (analysisTask?.id === task.id && revision.value === expectedRevision) {
          analysis.setLines(progress, false);
        }
      },
    },
  );
  analysisTask = task;

  void task.promise
    .then((result) => {
      if (analysisTask?.id !== task.id) return;
      analysisTask = null;
      if (revision.value === expectedRevision && liveAnalysisEnabled.value) analysis.setLines(result);
    })
    .catch((error: unknown) => {
      if (analysisTask?.id !== task.id) return;
      analysisTask = null;
      analysis.setAnalyzing(false);
      if (!(error instanceof Error) || error.name !== 'AbortError') {
        runtime.lastError = error instanceof Error ? error.message : String(error);
      }
    });
}

// Hiding the engine panel also stops live analysis; showing it resumes.
watch(() => layout.value.showEngine, (visible) => {
  analysis.setLiveAnalysisEnabled(visible);
}, { immediate: true });
const stopAnalysisWatch = watch(
  [liveAnalysisEnabled, revision, multiPV, depth, timeBudgetMs],
  runAnalysis,
);
onMounted(async () => {
  globalThis.document.addEventListener('keydown', handleAnalysisShortcut, true);
  globalThis.document.addEventListener('jiuziqi:more-action', handleMoreAction);
  globalThis.document.addEventListener('pointerdown', closeLayoutOnOutsideClick);
  globalThis.document.addEventListener('pointermove', updateWorkspaceResize);
  globalThis.document.addEventListener('pointerup', finishWorkspaceResize);
  globalThis.document.addEventListener('pointercancel', finishWorkspaceResize);
  globalThis.addEventListener('pagehide', handleAnalysisPageHide);
  globalThis.document.addEventListener('visibilitychange', handleAnalysisVisibilityChange);
  const sharedFen = route.query.fen;
  if (typeof sharedFen === 'string' && sharedFen.trim()) {
    try {
      game.loadFEN(sharedFen.trim());
      moveNowMessage.value = '已从分享链接载入局面。';
    } catch (error) {
      moveNowMessage.value = error instanceof Error ? error.message : '分享链接中的 FEN 无效。';
    }
  } else {
    await restoreAnalysisRecovery();
  }
  if (route.query.action === 'import') {
    await router.replace({ path: '/analysis', query: { fen: route.query.fen } });
    await importFen();
  }
  // Start only after the board and workspace have mounted; EngineClient queues
  // the request until its Worker reports ready.
  runAnalysis();
});
watch(() => lines.value.length, (length) => {
  if (activeLineIndex.value >= length) activeLineIndex.value = 0;
});

onBeforeUnmount(() => {
  persistAnalysisRecovery();
  globalThis.document.removeEventListener('keydown', handleAnalysisShortcut, true);
  globalThis.document.removeEventListener('jiuziqi:more-action', handleMoreAction);
  globalThis.document.removeEventListener('pointerdown', closeLayoutOnOutsideClick);
  globalThis.document.removeEventListener('pointermove', updateWorkspaceResize);
  globalThis.document.removeEventListener('pointerup', finishWorkspaceResize);
  globalThis.document.removeEventListener('pointercancel', finishWorkspaceResize);
  globalThis.removeEventListener('pagehide', handleAnalysisPageHide);
  globalThis.document.removeEventListener('visibilitychange', handleAnalysisVisibilityChange);
  globalThis.document.body.classList.remove('workspace-resizing');
  stopAnalysisWatch();
  stopAnalysisRecoveryWatch();
  cancelAnalysis();
  moveTask.value?.cancel();
  moveTask.value = null;
});

function updateMultiPV(event: Event): void {
  analysis.setMultiPV(Number((event.target as HTMLSelectElement).value));
}

function updateDepth(event: Event): void {
  analysis.setDepth(Number((event.target as HTMLInputElement).value));
}

function updateTimeBudget(event: Event): void {
  analysis.setTimeBudget(Number((event.target as HTMLInputElement).value));
}

function updateArrows(event: Event): void {
  analysis.setShowArrows((event.target as HTMLInputElement).checked);
}

async function startNewGame(): Promise<void> {
  if (game.steps > 0) {
    const confirmed = await confirmDialog(
      '开始新局',
      '当前分析棋局尚有着法。开始新局将清除当前未保存局面，已保存棋谱不会受影响。',
      '开始新局',
    );
    if (!confirmed) return;
  }
  historyArchive.value = null;
  historyCursor.value = null;
  game.newGame();
  moveNowMessage.value = '';
  showToast('已开始新局。');
}

function switchCandidate(): void {
  if (lines.value.length < 2) return;
  activeLineIndex.value = (activeLineIndex.value + 1) % lines.value.length;
}

function selectCandidate(index: number): void {
  activeLineIndex.value = index;
}

function previewCandidate(index: number): void {
  hoveredCandidateIndex.value = index;
}

function clearCandidatePreview(index: number): void {
  if (hoveredCandidateIndex.value === index) hoveredCandidateIndex.value = null;
}

function jumpToMove(index: number): void {
  const archive = historyArchive.value ?? game.serialize();
  try {
    const fullGame = Game.deserialize(archive);
    const replay = Game.fromSnapshot(fullGame.initialSnapshot);
    if (index < -1 || index >= fullGame.records.length) throw new RangeError('棋谱步数超出范围。');
    const records = index < 0 ? [] : fullGame.records.slice(0, index + 1);
    for (const record of records) {
      const moved = record.kind === 'place'
        ? replay.place(record.to)
        : replay.move(record.from ?? -1, record.to);
      if (!moved || (record.remove !== null && !replay.remove(record.remove))) {
        throw new Error('无法重建所选棋谱局面。');
      }
    }
    historyArchive.value = archive;
    historyCursor.value = index;
    game.loadSerialized(replay.serialize());
  } catch (error) {
    moveNowMessage.value = error instanceof Error ? error.message : '棋谱定位失败。';
  }
}


function handleAnalysisShortcut(event: globalThis.KeyboardEvent): void {
  if (shouldIgnoreWorkspaceShortcut(event)) return;
  const target = event.target;
  if (
    (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
    target instanceof globalThis.HTMLElement &&
    target.closest('[role="separator"]')
  ) {
    return;
  }
  const key = event.key.toLowerCase();

  if (event.code === 'Space') {
    event.preventDefault();
    event.stopPropagation();
    analysis.setEnabled(!enabled.value);
    return;
  }
  if (key === 'h') {
    event.preventDefault();
    event.stopPropagation();
    analysis.setEnabled(true);
    analysis.setShowArrows(true);
    activeLineIndex.value = 0;
    if (lines.value.length === 0 && !isAnalyzing.value && liveAnalysisEnabled.value) runAnalysis();
    return;
  }
  if (key === 'z') {
    event.preventDefault();
    event.stopPropagation();
    if (historyArchive.value) {
      goToPreviousMove();
      return;
    }
    if (moveTask.value) {
      moveTask.value.cancel();
      moveTask.value = null;
    }
    const undone = game.undo();
    if (undone) {
      historyCursor.value = null;
      moveNowMessage.value = '已悔棋一步。';
    } else if (game.steps > 0) {
      // A reconstructed/loaded Game has no transient undo stack. Rebuild
      // the previous position from the persisted move records instead.
      jumpToMove(game.steps - 2);
      moveNowMessage.value = '已悔棋一步。';
    }
    return;
  }
  if (key === 'e') {
    event.preventDefault();
    event.stopPropagation();
    void router.push('/editor');
    return;
  }
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    event.stopPropagation();
    goToPreviousMove();
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    event.stopPropagation();
    goToNextMove();
  }
}

function restoreLatestPosition(): void {
  if (!historyArchive.value) return;
  const archive = historyArchive.value;
  historyArchive.value = null;
  historyCursor.value = null;
  game.loadSerialized(archive);
}

function goToFirstMove(): void {
  if (moveRecords.value.length > 0) jumpToMove(0);
}

function goToPreviousMove(): void {
  if (moveRecords.value.length === 0) return;
  const current = historyCursor.value ?? moveRecords.value.length - 1;
  jumpToMove(current - 1);
}

function goToNextMove(): void {
  if (historyCursor.value === null) return;
  if (historyCursor.value >= moveRecords.value.length - 1) restoreLatestPosition();
  else jumpToMove(historyCursor.value + 1);
}

function applyEngineMove(move: EngineMove): boolean {
  if (move.from < 0 && move.to < 0 && move.remove >= 0) return game.remove(move.remove);
  const moved = move.from < 0 ? game.place(move.to) : game.move(move.from, move.to);
  if (!moved) return false;
  return move.remove < 0 || game.remove(move.remove);
}

function moveNow(): void {
  if (historyArchive.value || game.isOver || homeIsThinking.value || moveTask.value) return;
  moveNowMessage.value = '引擎正在计算着法…';
  const expectedRevision = revision.value;
  const task = runtime.submit<EngineMove | null>({
    type: 'ai',
    save: game.serialize(),
    level: 4,
  });
  moveTask.value = task;
  void task.promise
    .then((move) => {
      if (moveTask.value?.id !== task.id) return;
      moveTask.value = null;
      if (revision.value !== expectedRevision) {
        moveNowMessage.value = '棋局已变化，已取消过期着法。';
        return;
      }
      if (!move || !applyEngineMove(move)) {
        moveNowMessage.value = '引擎未能返回有效着法。';
        return;
      }
      moveNowMessage.value = '已执行引擎着法。';
    })
    .catch((error: unknown) => {
      if (moveTask.value?.id !== task.id) return;
      moveTask.value = null;
      if (error instanceof Error && error.name === 'AbortError') return;
      moveNowMessage.value = error instanceof Error ? error.message : '引擎计算失败。';
    });
}

function openResearch(): void {
  researchGame.loadSnapshot(snapshot.value);
  const id = 'research-' + Date.now().toString(36);
  void router.push('/research/' + id);
}

async function importFen(): Promise<void> {
  const fen = await requestTextDialog(
    '导入 FEN',
    '粘贴九子棋 FEN 局面。载入前会先校验格式，错误内容不会改变当前棋局。',
    { initialValue: '', placeholder: '输入九子棋 FEN…' },
    '载入 FEN',
  );
  if (fen === null || !fen.trim()) return;
  try {
    game.loadFEN(fen.trim());
    historyArchive.value = null;
    historyCursor.value = null;
    moveNowMessage.value = 'FEN 局面已载入。';
    showToast('FEN 局面已载入。');
  } catch (error) {
    moveNowMessage.value = error instanceof Error ? error.message : 'FEN 格式无效。';
    showToast(moveNowMessage.value);
  }
}

async function shareFen(): Promise<void> {
  const fen = game.toFEN();
  const sharePath = router.resolve({ path: '/analysis', query: { fen } }).href;
  const shareUrl = new globalThis.URL(sharePath, globalThis.location.href).href;
  try {
    await globalThis.navigator.clipboard.writeText(shareUrl);
    moveNowMessage.value = '局面分享链接已复制。';
  } catch {
    await requestTextDialog('复制分享链接', '剪贴板不可用，请从下方文本框复制分享链接。', { initialValue: shareUrl, readOnly: true }, '完成');
  }
}

function handleMoreAction(event: Event): void {
  const action = (event as globalThis.CustomEvent<string>).detail;
  if (typeof action !== 'string') return;
  if (action === 'undo') {
    if (historyArchive.value) {
      goToPreviousMove();
      return;
    }
    if (moveTask.value) {
      moveTask.value.cancel();
      moveTask.value = null;
    }
    const undone = game.undo();
    if (undone) {
      historyCursor.value = null;
      moveNowMessage.value = '已悔棋一步。';
    } else if (game.steps > 0) {
      jumpToMove(game.steps - 2);
      moveNowMessage.value = '已悔棋一步。';
    }
  } else if (action === 'hint') {
    analysis.setEnabled(true);
    analysis.setShowArrows(true);
    activeLineIndex.value = 0;
    if (lines.value.length === 0 && !isAnalyzing.value && liveAnalysisEnabled.value) runAnalysis();
  } else if (action === 'share') {
    void shareFen();
  } else if (action === 'import') {
    void importFen();
  } else if (action === 'flip') {
    workspace.flipBoard();
  } else if (action === 'save-branch') {
    void router.push({
      path: '/research/research-default',
      query: { action: 'save-branch', fen: game.toFEN() },
    });
  } else if (action === 'export') {
    void exportCurrentGame();
  } else if (action === 'favorite') {
    void favoriteCurrentGame();
  }
}

async function exportCurrentGame(): Promise<void> {
  savedGameId.value = null;
  await saveCurrentGame(game.serialize());
  const id = savedGameId.value;
  if (!id) {
    showToast(saveMessage.value || '保存棋谱失败，无法导出。');
    return;
  }
  await router.push({ path: '/replay/' + encodeURIComponent(id), query: { action: 'export' } });
}

async function favoriteCurrentGame(): Promise<void> {
  const favoriteKey = 'jiuziqi.v2.favorite-game-ids';
  savedGameId.value = null;
  await saveCurrentGame(game.serialize());
  const id = savedGameId.value;
  if (!id) {
    showToast(saveMessage.value || '保存棋局失败，未加入收藏夹。');
    return;
  }
  try {
    const raw = globalThis.localStorage.getItem(favoriteKey);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    const ids = Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : [];
    globalThis.localStorage.setItem(favoriteKey, JSON.stringify([id, ...ids.filter((value) => value !== id)]));
    showToast('当前局面已加入收藏夹。');
  } catch {
    showToast('浏览器存储不可用，无法保存收藏。');
  }
}

function formatMove(record: (typeof moveRecords.value)[number] | null | undefined): string {
  if (!record) return '—';
  const move = record.kind === 'place'
    ? '落子 ' + (record.to + 1)
    : (Number(record.from) + 1) + ' → ' + (record.to + 1);
  return move + (record.remove !== null && record.remove >= 0 ? ' · 吃 ' + (record.remove + 1) : '');
}

function formatPv(line: AnalysisLine): string {
  return line.pv.slice(0, 8)
    .map((move) => move.from < 0 ? '落 ' + (move.to + 1) : (move.from + 1) + '→' + (move.to + 1))
    .join(' · ') || '暂无候选着法';
}

function formatScore(score: number): string {
  if (score >= 900_000) return '胜势';
  if (score <= -900_000) return '败势';
  const value = score / 100;
  return (value >= 0 ? '+' : '') + value.toFixed(2);
}
</script>

<template>
  <section class="workspace-page" aria-labelledby="analysis-title">
    <output data-testid="home-ai-mask" hidden>{{ aiMask }}</output>
    <div class="page-heading">
      <div>
        <p class="eyebrow">九子棋 AI / 分析</p>
        <h1 id="analysis-title">棋局分析</h1>
        <p class="muted">棋谱、局势评估与引擎候选着法集中显示。</p>
      </div>
      <span class="state-chip">分析模式：{{ enabled ? "开启" : "关闭" }}</span>
    </div>

    <div class="analysis-toolbar" aria-label="棋局操作">
      <button type="button" @click="startNewGame">新局</button>
      <button type="button" :aria-pressed="Boolean(aiMask & 1)" @click="homeEngine.setColorEnabled('red', !(aiMask & 1))">引擎执红</button>
      <button type="button" :aria-pressed="Boolean(aiMask & 2)" @click="homeEngine.setColorEnabled('black', !(aiMask & 2))">引擎执黑</button>
      <button type="button" :aria-pressed="enabled" @click="toggleAnalysisMode">分析模式</button>
      <button type="button" @click="workspace.flipBoard()">翻转</button>
      <button type="button" @click="importFen">导入</button>
      <button type="button" @click="shareFen">分享</button>
      <button type="button" @click="router.push('/editor')">摆局</button>
      <span ref="layoutAnchor" class="layout-anchor" @keydown.esc="layoutOpen = false">
        <button type="button" :aria-expanded="layoutOpen" @click="layoutOpen = !layoutOpen">布局⌄</button>
        <div v-if="layoutOpen" class="layout-panel" role="group" aria-label="布局设置">
          <div class="layout-panel-head">
            <strong>布局</strong>
            <button type="button" @click="resetLayout">恢复默认</button>
          </div>
          <div class="layout-position" role="group" aria-label="棋盘位置">
            <span>棋盘位置</span>
            <button v-for="option in alignOptions" :key="option.value" type="button" :aria-pressed="layout.boardAlign === option.value" @click="layout.boardAlign = option.value">{{ option.label }}</button>
          </div>
          <label v-for="option in panelOptions" :key="option.key" class="layout-toggle">
            <span>{{ option.label }}</span>
            <input v-model="layout[option.key]" type="checkbox" role="switch">
          </label>
        </div>
      </span>
    </div>
    <p v-if="saveMessage || moveNowMessage" class="analysis-feedback" role="status" aria-live="polite">{{ saveMessage }} {{ moveNowMessage }}</p>
    <section
      v-if="preferences.evaluationBar"
      class="top-evaluation-bar"
      aria-label="顶部引擎评估条"
    >
      <div class="evaluation-bar-labels">
        <span>黑方</span>
        <strong>{{ evaluationLabel }}</strong>
        <span>红方</span>
      </div>
      <div
        class="evaluation-bar-track"
        role="meter"
        aria-label="引擎评估条"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="evaluationPercentage"
        :aria-valuetext="evaluationLabel"
      >
        <span class="evaluation-bar-indicator" :style="{ left: evaluationPercentage + '%' }"></span>
      </div>
    </section>

    <nav v-if="availableMobilePanels.length > 0" class="mobile-panel-tabs" aria-label="分析工作区面板" role="tablist">
      <button v-if="layout.showNotation" type="button" role="tab" :aria-pressed="activePanel === 'notation'" @click="activePanel = 'notation'">棋谱</button>
      <button v-if="layout.showChart" type="button" role="tab" :aria-pressed="activePanel === 'chart'" @click="activePanel = 'chart'">局势图</button>
      <button v-if="layout.showEngine" type="button" role="tab" :aria-pressed="activePanel === 'engine'" @click="activePanel = 'engine'">引擎</button>
    </nav>

    <div
      ref="analysisLayoutElement"
      class="analysis-layout"
      :data-panel="activePanel"
      :data-align="layout.boardAlign"
      :data-side="showSidePanel"
      :data-engine="layout.showEngine"
      :style="{ '--analysis-panel-width': workspaceResizeValue('analysis') + 'px', '--engine-panel-width': workspaceResizeValue('engine') + 'px' }"
    >
      <aside v-show="showSidePanel" class="move-panel" aria-label="棋谱">
        <div v-show="layout.showNotation" class="move-panel-head">
          <h2>棋谱</h2>
          <span class="move-count">{{ moveRecords.length }} 步</span>
        </div>
        <div v-show="layout.showNotation" class="move-list">
          <div v-for="row in moveRows" :key="row.number" class="move-row">
            <span class="move-number">{{ row.number }}</span>
            <button v-if="row.red" type="button" class="move-cell move-jump" :aria-label="'跳转到第' + (row.redIndex + 1) + '手'" :aria-pressed="historyCursor === row.redIndex" @click="jumpToMove(row.redIndex)">{{ formatMove(row.red) }}</button>
            <span v-else class="move-cell">—</span>
            <button v-if="row.black" type="button" class="move-cell move-jump" :aria-label="'跳转到第' + (row.blackIndex + 1) + '手'" :aria-pressed="historyCursor === row.blackIndex" @click="jumpToMove(row.blackIndex)">{{ formatMove(row.black) }}</button>
            <span v-else class="move-cell">—</span>
          </div>
          <p v-if="moveRows.length === 0" class="move-empty">新局已准备好，走棋后会在此记录。</p>
        </div>
        <div v-show="layout.showNotation" class="notation-actions">
          <div v-if="moveRecords.length > 0" class="notation-history-actions" aria-label="棋谱导航">
            <button type="button" :disabled="historyCursor === 0" @click="goToFirstMove">首步</button>
            <button type="button" :disabled="historyCursor === -1" @click="goToPreviousMove">上一步</button>
            <button type="button" :disabled="historyCursor === null" @click="goToNextMove">下一步</button>
            <button v-if="historyArchive" type="button" @click="restoreLatestPosition">末步</button>
          </div>
          <section class="notation-save-controls" aria-label="棋谱管理">
            <label>棋局名称 <input v-model="saveName" maxlength="60" /></label>
            <button type="button" :disabled="saving || Boolean(historyArchive)" @click="saveCurrentGame(game.serialize())">保存</button>
            <button v-if="savedGameId" type="button" @click="openSavedReplay">查看棋谱</button>
          </section>
        </div>
        <section v-show="layout.showChart" class="evaluation-curve" aria-label="局势曲线">
          <div class="evaluation-curve-head">
            <h3>局势曲线</h3>
            <span>{{ evaluationHistory.length - 1 }} 手</span>
          </div>
          <svg
            v-if="evaluationHistory.length >= 2"
            viewBox="0 0 260 100"
            role="img"
            aria-label="红方优势在上、黑方优势在下"
          >
            <line x1="8" y1="50" x2="252" y2="50" class="evaluation-zero-line" />
            <polyline :points="evaluationPolyline" class="evaluation-curve-line" />
            <circle
              v-for="point in evaluationPlotPoints"
              :key="'hit-' + point.index"
              :cx="point.x"
              :cy="point.y"
              :r="point.hitRadius"
              class="evaluation-curve-point"
              role="button"
              tabindex="0"
              :aria-label="(point.index === 0 ? '初始局面' : '跳转到第' + point.index + '手局面') + '，评估 ' + formatScore(point.score)"
              @pointerenter="hoveredEvaluationPoint = point"
              @pointerleave="hoveredEvaluationPoint = null"
              @focus="hoveredEvaluationPoint = point"
              @blur="hoveredEvaluationPoint = null"
              @pointerup.prevent.stop="jumpToMove(point.index - 1)"
              @keydown.enter.prevent="jumpToMove(point.index - 1)"
              @keydown.space.prevent="jumpToMove(point.index - 1)"
            >
              <title>{{ point.index === 0 ? '初始局面' : point.index + ' 手' }} · {{ formatScore(point.score) }}</title>
            </circle>
            <circle
              v-for="point in evaluationPlotPoints"
              :key="'marker-' + point.index"
              :cx="point.x"
              :cy="point.y"
              r="4"
              class="evaluation-curve-marker"
              aria-hidden="true"
            />
          </svg>
          <p
            v-if="hoveredEvaluationPoint"
            class="evaluation-curve-tooltip"
            role="status"
            aria-live="polite"
          >{{ hoveredEvaluationPoint.index === 0 ? '初始局面' : '第 ' + hoveredEvaluationPoint.index + ' 手' }} · {{ formatScore(hoveredEvaluationPoint.score) }}</p>
          <p v-else-if="evaluationHistory.length < 2">完成至少一步棋后显示局势曲线。</p>
          <p v-else>上方为红方优势，下方为黑方优势；悬停或聚焦查看评估，点击节点可定位局面。</p>
        </section>
      </aside>

      <div
        v-if="showSidePanel"
        class="workspace-resizer analysis-resizer"
        role="separator"
        aria-orientation="vertical"
        aria-label="调整棋谱面板宽度"
        aria-valuemin="180"
        aria-valuemax="360"
        :aria-valuenow="workspaceResizeValue('analysis')"
        :aria-valuetext="workspaceResizeValue('analysis') + ' 像素'"
        tabindex="0"
        @pointerdown="beginWorkspaceResize('analysis', $event)"
        @keydown="handleWorkspaceResizeKey('analysis', $event)"
      />
      <section class="board-region" aria-label="九子棋棋盘">
        <div v-if="faceToFaceMessage" class="face-to-face-turn" role="status">{{ faceToFaceMessage }}</div>
        <BoardCanvas
          :snapshot="snapshot"
          :flipped="boardFlipped"
          :selected-point="selectedPoint"
          :last-move-point="lastMovePoint"
          :legal-moves="legalMoves"
          :legal-removals="legalRemovals"
          :threat-points="visibleThreatPoints"
          :arrows="arrows"
          :preview-move="previewMove"
          :disabled="phase === 'finished' || shouldHomeMove || Boolean(historyArchive)"
          :show-coordinates="preferences.coordinates"
          :piece-patterns="preferences.piecePatterns"
          @point-click="handlePointClick"
        />
        <div class="board-status" aria-live="polite">
          <strong>{{ turnLabel }}</strong>
          <span>{{ phaseLabel }}</span>
          <span>红 {{ redPieces }} / 黑 {{ blackPieces }}</span>
          <span>红手中 {{ snapshot.inHand[1] }} · 黑手中 {{ snapshot.inHand[2] }}</span>
          <span v-if="homeIsThinking">引擎思考中…</span>
          <span v-if="homeEngineError" class="error-text">{{ homeEngineError }}</span>
          <button v-if="homeEngineError" type="button" @click="retryHomeEngine()">重试引擎</button>
        </div>
      </section>

      <div
        v-if="layout.showEngine"
        class="workspace-resizer engine-resizer"
        role="separator"
        aria-orientation="vertical"
        aria-label="调整引擎面板宽度"
        aria-valuemin="220"
        aria-valuemax="380"
        :aria-valuenow="workspaceResizeValue('engine')"
        :aria-valuetext="workspaceResizeValue('engine') + ' 像素'"
        tabindex="0"
        @pointerdown="beginWorkspaceResize('engine', $event)"
        @keydown="handleWorkspaceResizeKey('engine', $event)"
      />
      <aside v-show="layout.showEngine" class="engine-panel">
        <div class="panel-heading"><h2>局势与引擎</h2><span>{{ engineStatus }}</span></div>
        <section class="evaluation-summary" aria-label="局势评估">
          <div><span>当前评估</span><strong>{{ selectedLine ? formatScore(selectedLine.score) : '等待分析' }}</strong></div>
          <p>{{ selectedLine ? '搜索深度 ' + selectedLine.depth + ' · ' + selectedLine.nodes.toLocaleString() + ' 节点' : '引擎正在准备实时分析结果。' }}</p>
        </section>
        <section v-if="engineError" class="engine-error" role="alert">
          <div>
            <strong>引擎分析暂时中断</strong>
            <p>{{ engineError }}</p>
          </div>
          <button type="button" @click="retryAnalysis">重试分析</button>
        </section>
        <section class="analysis-controls">
          <h3>候选着法</h3>
          <p v-if="!liveAnalysisEnabled" class="muted">实时分析已暂停。</p>
          <p v-else-if="isAnalyzing && lines.length === 0" class="muted">引擎正在准备候选着法…</p>
          <p v-else-if="lines.length === 0" class="muted">等待实时分析结果…</p>
          <button
            v-for="(line, index) in lines"
            :key="index"
            type="button"
            class="analysis-line"
            :aria-pressed="activeLineIndex === index"
            @click="selectCandidate(index)"
            @pointerenter="previewCandidate(index)"
            @pointerleave="clearCandidatePreview(index)"
            @focus="previewCandidate(index)"
            @blur="clearCandidatePreview(index)"
          >
            <strong>PV {{ index + 1 }}</strong>
            <span>{{ formatScore(line.score) }}</span>
            <span>深度 {{ line.depth }}</span>
            <span>{{ line.nodes.toLocaleString() }} 节点</span>
            <span>{{ line.elapsed }} ms</span>
            <span class="analysis-pv">{{ formatPv(line) }}</span>
          </button>
        </section>
        <div class="engine-actions" aria-label="引擎操作">
          <button type="button" :disabled="Boolean(historyArchive) || game.isOver || homeIsThinking || isMovePending" @click="moveNow">立即出着</button>
          <button type="button" :disabled="lines.length < 2" @click="switchCandidate">换着</button>
          <button type="button" @click="openResearch">研究</button>
        </div>
        <section class="analysis-controls">
          <h3>引擎设置</h3>
          <label>Multi-PV
            <select :value="multiPV" :disabled="!liveAnalysisEnabled" @change="updateMultiPV">
              <option v-for="count in [1, 2, 3, 4, 5]" :key="count" :value="count">{{ count }} 条</option>
            </select>
          </label>
          <label>搜索深度
            <input :value="depth" type="number" min="1" max="32" :disabled="!liveAnalysisEnabled" @change="updateDepth">
          </label>
          <label>时间预算（毫秒）
            <input :value="timeBudgetMs" type="number" min="100" max="120000" :disabled="!liveAnalysisEnabled" @change="updateTimeBudget">
          </label>
          <label class="inline-check">
            <input :checked="showArrows" type="checkbox" :disabled="!liveAnalysisEnabled" @change="updateArrows">
            显示最佳变例箭头
          </label>
          <p v-if="isAnalyzing" class="muted" aria-live="polite">实时分析中…</p>
        </section>
      </aside>
    </div>
  </section>
</template>
