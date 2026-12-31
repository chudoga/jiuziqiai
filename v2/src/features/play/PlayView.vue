<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { storeToRefs } from 'pinia';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { Game } from '../../domain/game';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { engineLevelForDifficulty, usePlayStore } from '../../stores/playStore';
import type { PlayColorChoice, PlayDifficulty, PlayMode } from '../../stores/playStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useAutoEngineTurn } from '../../engine/useAutoEngineTurn';
import { useEngineRuntimeStore } from '../../stores/engineRuntimeStore';
import type { EngineMove } from '../../engine/search';
import type { Color } from '../../domain/types';
import type { TaskHandle } from '../../engine/client';
import { useUiPreferences } from '../../services/uiPreferences';
import { useGamePersistence } from '../../services/useGamePersistence';
import { confirmDialog, showToast } from '../../services/feedback';
import { shouldIgnoreWorkspaceShortcut } from '../../services/keyboardShortcuts';
import { MatchRepository } from '../../storage/repositories';
import { useStorageDatabase } from '../../storage/injection';

const route = useRoute();
const router = useRouter();
const { game, snapshot, phase, selectedPoint, legalMoves, legalRemovals, threatPoints, handlePointClick } =
  useGameBoardInteraction('play');
const play = usePlayStore();
const workspace = useWorkspaceStore();
const runtime = useEngineRuntimeStore();
const { difficulty, mode, aiMask, humanColorChoice, humanColor } = storeToRefs(play);
const modeOptions: { value: PlayMode; label: string }[] = [
  { value: 'ai', label: '人机对弈' },
  { value: 'local-two-player', label: '本地双人' },
];
const difficultyOptions: { value: PlayDifficulty; label: string }[] = [
  { value: 'beginner', label: '菜鸟' },
  { value: 'novice', label: '学徒' },
  { value: 'intermediate', label: '高手' },
  { value: 'advanced', label: '专家' },
  { value: 'master', label: '大师' },
];
const colorOptions: { value: PlayColorChoice; label: string }[] = [
  { value: 'red', label: '红' },
  { value: 'random', label: '随机' },
  { value: 'black', label: '黑' },
];
const { boardFlipped } = storeToRefs(workspace);
const { revision } = storeToRefs(game);
const { preferences } = useUiPreferences();
const matchRepository = new MatchRepository(useStorageDatabase());
const activeMatchId = ref('');
const activeMatchStartedAt = ref(0);
const recordedMatchIds = new Set<string>();
const { saveName, saveMessage, savedGameId, saving, saveCurrentGame, openSavedReplay, saveRecovery, saveRecoverySettings, loadRecovery, clearRecovery } = useGamePersistence('对弈棋局');
const hasRecovery = ref(false);
const recoveryChecked = ref(false);
const recoveryCheckFailed = ref(false);
const gameStarted = ref(false);
const optionsOpen = ref(false);
const showMoveList = ref(true);
const hintMessage = ref('');
const hintMove = ref<EngineMove | null>(null);
const clockRemaining = ref<[number, number]>([0, 0]);
let clockTimer: ReturnType<typeof globalThis.setInterval> | null = null;
let clockTurn: Color = snapshot.value.turn;
let lastClockTick = Date.now();
let lastClockPersistSecond = -1;
const hintTask = ref<TaskHandle<EngineMove | null> | null>(null);
const showOpening = ref(false);
const resultOverlayVisible = ref(true);
let openingTimer: ReturnType<typeof globalThis.setTimeout> | null = null;
let recoveryQueue = Promise.resolve();
const visibleThreatPoints = computed(() => preferences.value.threatWarning ? threatPoints.value : []);
const shouldPlayAiMove = computed(
  () =>
    gameStarted.value &&
    mode.value === 'ai' &&
    !game.isOver &&
    Boolean(aiMask.value & (snapshot.value.turn === 1 ? 1 : 2)),
);
const aiLevel = computed(() => engineLevelForDifficulty(difficulty.value));
const { isThinking: playIsThinking, error: playEngineError, retry: retryPlayEngine } =
  useAutoEngineTurn(shouldPlayAiMove, aiLevel, 'play');
const turnLabel = computed(() => (snapshot.value.turn === 1 ? '红方行棋' : '黑方行棋'));
const moveRecords = computed(() => {
  const turn = snapshot.value.turn;
  return turn === 1 || turn === 2 ? Game.deserialize(game.serialize()).records : [];
});
const lastMovePoint = computed(() => moveRecords.value.length > 0
  ? moveRecords.value[moveRecords.value.length - 1]?.to ?? null
  : null);
const moveRows = computed(() => Array.from({ length: Math.ceil(moveRecords.value.length / 2) }, (_, index) => ({
  number: index + 1,
  red: moveRecords.value[index * 2],
  black: moveRecords.value[index * 2 + 1] ?? null,
})));
const resultLabel = computed(() => {
  const result = game.result;
  if (!result) return '';
  if (result.type === 'draw') return '双方和棋';
  return result.winner === 1 ? '红方获胜' : '黑方获胜';
});
const resultTone = computed(() => {
  if (!game.result || game.result.type === 'draw') return 'draw';
  if (mode.value !== 'ai') return 'win';
  const humanSide = humanColor.value === 'red' ? 1 : 2;
  return game.result.winner === humanSide ? 'win' : 'loss';
});
const resultMessage = computed(() => {
  if (game.result?.type === 'win' && game.result.reason === 'timeout') return '对局因超时结束，计时归零的一方判负。';
  if (!game.result || game.result.type === 'draw') return '双方势均力敌，本局以和棋结束。';
  if (mode.value !== 'ai') return '本局对局已经结束。';
  return resultTone.value === 'win' ? '恭喜你赢得本局！' : '别灰心，调整策略再来一局。';
});
const actionMessage = ref('');
const redPieces = computed(() => snapshot.value.board.filter((cell) => cell === 1).length);
const blackPieces = computed(() => snapshot.value.board.filter((cell) => cell === 2).length);
const faceToFaceMessage = computed(() =>
  preferences.value.faceToFace && gameStarted.value && mode.value === 'local-two-player' && !game.isOver
    ? '请对面的玩家观看棋盘，轮到' + (snapshot.value.turn === 1 ? '红方' : '黑方') + '了！'
    : '',
);
const phaseLabel = computed(() => {
  if (phase.value === 'placing') return '摆子阶段';
  if (phase.value === 'moving') return '移动阶段';
  if (phase.value === 'removing') return '吃子阶段';
  return '本局结束';
});

function currentRecoverySettings() {
  return {
    mode: mode.value,
    difficulty: difficulty.value,
    humanColorChoice: humanColorChoice.value,
    humanColor: humanColor.value,
    clockRemaining: [...clockRemaining.value] as [number, number],
    matchId: activeMatchId.value,
    matchStartedAt: activeMatchStartedAt.value,
  };
}
function resetClock(remaining?: [number, number]): void {
  const limit = snapshot.value.timeLimit;
  const source = remaining ?? [limit, limit];
  clockRemaining.value = [
    Math.min(limit, Math.max(0, source[0])),
    Math.min(limit, Math.max(0, source[1])),
  ];
  clockTurn = snapshot.value.turn;
  lastClockTick = Date.now();
  lastClockPersistSecond = Math.floor(clockRemaining.value[clockTurn === 1 ? 0 : 1]);
}
function formatClock(seconds: number): string {
  const total = Math.max(0, Math.ceil(seconds));
  return String(Math.floor(total / 60)).padStart(2, '0') + ':' + String(total % 60).padStart(2, '0');
}
function persistClockSettings(): void {
  if (gameStarted.value && snapshot.value.timeLimit > 0 && game.steps > 0 && !game.isOver) {
    saveRecoverySettings(currentRecoverySettings());
  }
}
function consumeClock(now: number, side: Color): boolean {
  const elapsed = Math.max(0, (now - lastClockTick) / 1000);
  lastClockTick = now;
  if (elapsed <= 0) return false;
  const index = side === 1 ? 0 : 1;
  const next: [number, number] = [...clockRemaining.value];
  next[index] = Math.max(0, next[index] - elapsed);
  clockRemaining.value = next;
  const wholeSeconds = Math.floor(next[index]);
  if (wholeSeconds !== lastClockPersistSecond) {
    lastClockPersistSecond = wholeSeconds;
    persistClockSettings();
  }
  return next[index] <= 0;
}
function finishOnTimeout(side: Color): void {
  hintTask.value?.cancel();
  hintTask.value = null;
  if (game.timeout(side)) {
    actionMessage.value = (side === 1 ? '红方' : '黑方') + '超时，' + (side === 1 ? '黑方' : '红方') + '获胜。';
  }
}
function tickClock(): void {
  if (!gameStarted.value || game.isOver || snapshot.value.timeLimit <= 0) {
    lastClockTick = Date.now();
    clockTurn = snapshot.value.turn;
    return;
  }
  if (snapshot.value.turn !== clockTurn) return;
  if (consumeClock(Date.now(), clockTurn)) finishOnTimeout(clockTurn);
}
function handlePlayPointClick(point: number): void {
  tickClock();
  if (!game.isOver) handlePointClick(point);
}

async function startNewGame(): Promise<void> {
  if (!game.isOver && (game.steps > 0 || hasRecovery.value)) {
    const confirmed = await confirmDialog(
      '覆盖未完成对局',
      '检测到未完成的对局。开始新局将覆盖上一局自动存档，已手动保存的棋谱不受影响。',
      '确定开始新局',
    );
    if (!confirmed) return;
  }
  gameStarted.value = false;
  resultOverlayVisible.value = true;
  await clearRecovery();
  hasRecovery.value = false;
  hintTask.value?.cancel();
  hintTask.value = null;
  hintMove.value = null;
  hintMessage.value = '';
  play.resolveRandomHumanColor();
  activeMatchId.value = 'match-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
  activeMatchStartedAt.value = Date.now();
  game.newGame();
  resetClock();
  gameStarted.value = true;
  showOpening.value = true;
  if (openingTimer !== null) globalThis.clearTimeout(openingTimer);
  openingTimer = globalThis.setTimeout(() => { showOpening.value = false; openingTimer = null; }, 1450);
  actionMessage.value = '新局已开始。';
  showToast('新局已开始。');
}

async function continueGame(): Promise<void> {
  try {
    const recovery = await loadRecovery();
    if (!recovery) {
      hasRecovery.value = false;
      actionMessage.value = '没有找到可恢复的未完成对局。';
      return;
    }
    gameStarted.value = false;
    game.loadSerialized(recovery.serialized);
    if (recovery.settings) play.restoreSessionSettings(recovery.settings);
    else play.resolveRandomHumanColor();
    activeMatchId.value = recovery.settings?.matchId || ('match-' + Date.now().toString(36));
    activeMatchStartedAt.value = recovery.settings?.matchStartedAt ?? Date.now();
    resetClock(recovery.settings?.clockRemaining);
    gameStarted.value = true;
    hasRecovery.value = false;
    actionMessage.value = '已从自动存档恢复上一局。';
  } catch (error) {
    actionMessage.value = error instanceof Error ? error.message : '恢复上一局失败。';
  }
}

function undoMove(): void {
  if (!game.undo()) actionMessage.value = '当前没有可悔棋的着法。';
  else actionMessage.value = '已悔棋一步。';
}

async function resignGame(): Promise<void> {
  if (game.isOver) return;
  const confirmed = await confirmDialog('确认认输', '确定认输并结束当前对局吗？', '认输');
  if (!confirmed) return;
  hintTask.value?.cancel();
  hintTask.value = null;
  if (game.resign()) {
    // Flush the revision watcher first so its terminal-state cleanup is enqueued
    // before this explicit cleanup barrier. Otherwise a late watcher can race
    // with navigation/reload and leave a stale unfinished recovery record.
    await nextTick();
    // Keep the play workspace mounted so the result overlay can render.
    // game.isOver disables further moves and the recovery watcher clears the save.
    actionMessage.value = '本局已认输。';
    await recoveryQueue.then(clearRecovery);
    hasRecovery.value = false;
  }
}

async function requestHint(): Promise<void> {
  if (game.isOver || playIsThinking.value || hintTask.value) return;
  hintMessage.value = '大师级引擎正在计算提示…';
  const expectedRevision = revision.value;
  // Hints intentionally use fixed master parameters, independent of the
  // selected opponent difficulty.
  const task = runtime.submit<EngineMove | null>({
    type: 'ai',
    save: game.serialize(),
    level: 4,
  });
  hintTask.value = task;
  try {
    const move = await task.promise;
    if (hintTask.value?.id !== task.id) return;
    hintTask.value = null;
    if (revision.value !== expectedRevision) return;
    if (!move) {
      hintMessage.value = '当前局面没有可用提示。';
      return;
    }
    hintMove.value = move;
    const from = move.from < 0 ? '' : '从 ' + (move.from + 1) + ' 移动到 ';
    hintMessage.value = move.from < 0 && move.to < 0 && move.remove >= 0
      ? '建议吃子：' + (move.remove + 1)
      : move.from < 0
        ? '建议落子：' + (move.to + 1) + (move.remove >= 0 ? '，并吃掉 ' + (move.remove + 1) : '')
        : '建议：' + from + (move.to + 1) + (move.remove >= 0 ? '，并吃掉 ' + (move.remove + 1) : '');
  } catch (error) {
    if (hintTask.value?.id !== task.id) return;
    hintTask.value = null;
    hintMessage.value = error instanceof Error ? error.message : '提示计算失败。';
  }
}

function handleMoreAction(event: Event): void {
  const action = (event as globalThis.CustomEvent<string>).detail;
  if (typeof action !== 'string') return;
  if (action === 'undo') {
    undoMove();
  } else if (action === 'hint') {
    void requestHint();
  } else if (action === 'flip') {
    workspace.flipBoard();
  } else if (action === 'resign') {
    void resignGame();
  } else if (action === 'draw') {
    void agreeDraw();
  } else if (action === 'replay' || action === 'export' || action === 'favorite') {
    if (!game.steps) {
      showToast('当前对局还没有棋步，无法执行此操作。');
      return;
    }
    void saveCurrentGame(game.serialize()).then(() => {
      const id = savedGameId.value;
      if (!id) {
        showToast(saveMessage.value || '保存棋谱失败。');
        return;
      }
      if (action === 'replay') {
        openSavedReplay();
      } else if (action === 'export') {
        void router.push({ path: '/replay/' + encodeURIComponent(id), query: { action: 'export' } });
      } else {
        try {
          const key = 'jiuziqi.v2.favorite-game-ids';
          const raw = globalThis.localStorage.getItem(key);
          const parsed: unknown = raw ? JSON.parse(raw) : [];
          const ids = Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : [];
          globalThis.localStorage.setItem(key, JSON.stringify([id, ...ids.filter((value) => value !== id)]));
          showToast('当前对局已加入收藏夹。');
        } catch {
          showToast('浏览器存储不可用，无法保存收藏。');
        }
      }
    });
  } else if (action === 'share') {
    const url = new globalThis.URL(globalThis.location.href);
    url.hash = 'fen=' + encodeURIComponent(game.toFEN());
    const clipboard = globalThis.navigator.clipboard;
    if (!clipboard) {
      showToast('当前浏览器不支持自动复制分享链接。');
      return;
    }
    void clipboard.writeText(url.toString())
      .then(() => showToast('当前对局分享链接已复制。'))
      .catch(() => showToast('无法访问剪贴板，请使用浏览器地址栏分享。'));
  } else if (action === 'import') {
    void router.push({ path: '/analysis', query: { fen: game.toFEN(), action: 'import' } });
  } else if (action === 'save-branch') {
    void router.push({ path: '/research/research-default', query: { action: 'save-branch', fen: game.toFEN() } });
  } else {
    showToast('此功能当前仅在分析主页或设置页提供。');
  }
}

async function agreeDraw(): Promise<void> {
  optionsOpen.value = false;
  if (game.isOver || game.steps === 0) return;
  const confirmed = await confirmDialog('确认和棋', '确认结束当前对局并接受和棋吗？', '接受和棋');
  if (confirmed && game.agreeDraw()) {
    hintTask.value?.cancel();
    hintTask.value = null;
    actionMessage.value = '双方以和棋结束。';
  }
}

watch(() => route.query.intent, async (intent) => {
  if (intent !== 'resign' && intent !== 'draw') return;
  if (!gameStarted.value) {
    actionMessage.value = '请先开始对局，再使用该操作。';
  } else if (intent === 'resign') {
    await resignGame();
  } else {
    await agreeDraw();
  }
  await router.replace({ query: { ...route.query, intent: undefined } });
}, { immediate: true });

function returnToAnalysis(): void {
  optionsOpen.value = false;
  void router.push('/analysis');
}

function returnToSettings(): void {
  optionsOpen.value = false;
  hintTask.value?.cancel();
  hintTask.value = null;
  gameStarted.value = false;
}

function formatMove(record: (typeof moveRecords.value)[number] | null | undefined): string {
  if (!record) return '—';
  return record.kind === 'place'
    ? '落子 ' + (record.to + 1)
    : (Number(record.from) + 1) + ' → ' + (record.to + 1);
}

const humanColorLabel = computed(() => humanColor.value === 'red' ? '红方' : '黑方');
const modeLabel = computed(() => mode.value === 'ai' ? '人机对弈' : '本地双人');
const difficultyLabel = computed(() => ({ beginner: '菜鸟', novice: '学徒', intermediate: '高手', advanced: '专家', master: '大师' })[difficulty.value]);
const hintArrows = computed(() => hintMove.value && hintMove.value.from >= 0
  ? [{ from: hintMove.value.from, to: hintMove.value.to }]
  : []);

const stopRecoveryWatch = watch(revision, () => {
  if (gameStarted.value && snapshot.value.timeLimit > 0 && !game.isOver) {
    const previousTurn = clockTurn;
    const expired = consumeClock(Date.now(), previousTurn);
    if (expired) {
      if (snapshot.value.turn !== previousTurn && game.canUndo) game.undo();
      if (snapshot.value.turn === previousTurn) finishOnTimeout(previousTurn);
    } else {
      clockTurn = snapshot.value.turn;
      lastClockTick = Date.now();
    }
  } else {
    clockTurn = snapshot.value.turn;
    lastClockTick = Date.now();
  }
  recoveryQueue = recoveryQueue.then(async () => {
    if (gameStarted.value && game.steps > 0 && !game.isOver) {
      await saveRecovery(game.serialize(), {
        ...currentRecoverySettings(),
      });
      hasRecovery.value = true;
    } else if (game.isOver) {
      await clearRecovery();
      hasRecovery.value = false;
    }
  }).catch((error: unknown) => {
    actionMessage.value = error instanceof Error ? error.message : '自动存档失败。';
  });
});

async function checkRecovery(): Promise<void> {
  recoveryChecked.value = false;
  recoveryCheckFailed.value = false;
  try {
    hasRecovery.value = Boolean(await loadRecovery());
    if (!hasRecovery.value && mode.value === 'ai' && humanColorChoice.value === 'random') {
      play.resolveRandomHumanColor();
    }
  } catch {
    hasRecovery.value = false;
    recoveryCheckFailed.value = false;
    actionMessage.value = '上一局自动存档无法读取，已忽略；可以开始新局。';
  } finally {
    recoveryChecked.value = true;
  }
}


function persistActivePlayRecovery(): void {
  if (!gameStarted.value || game.steps === 0 || game.isOver) return;
  const serialized = game.serialize();
  const settings = currentRecoverySettings();
  saveRecoverySettings(settings);
  recoveryQueue = recoveryQueue.then(() => saveRecovery(serialized, settings)).catch((error: unknown) => {
    actionMessage.value = error instanceof Error ? error.message : '页面隐藏时自动存档失败。';
  });
}
function handlePlayPageHide(): void {
  persistActivePlayRecovery();
}
function handlePlayVisibilityChange(): void {
  if (globalThis.document.visibilityState === 'hidden') persistActivePlayRecovery();
}

function handlePlayShortcut(event: globalThis.KeyboardEvent): void {
  if (shouldIgnoreWorkspaceShortcut(event) || !gameStarted.value || game.isOver || optionsOpen.value) return;
  const key = event.key.toLowerCase();
  if (key === 'h') {
    event.preventDefault();
    void requestHint();
  } else if (key === 'z') {
    event.preventDefault();
    undoMove();
  }
}

onMounted(() => {
  globalThis.document.addEventListener('keydown', handlePlayShortcut);
  globalThis.document.addEventListener('jiuziqi:more-action', handleMoreAction);
  globalThis.addEventListener('pagehide', handlePlayPageHide);
  globalThis.document.addEventListener('visibilitychange', handlePlayVisibilityChange);
  void checkRecovery();
  clockTimer = globalThis.setInterval(tickClock, 200);
});

watch(revision, () => {
  if (game.isOver) {
    // Do not expose the terminal result until the recovery queue has removed
    // the unfinished-game record. A reload immediately after the dialog opens
    // must never offer a completed game as resumable.
    resultOverlayVisible.value = false;
    void recoveryQueue.then(() => {
      hasRecovery.value = false;
      resultOverlayVisible.value = true;
    });
  }
  if (game.isOver && activeMatchId.value && !recordedMatchIds.has(activeMatchId.value)) {
    const id = activeMatchId.value;
    recordedMatchIds.add(id);
    const result = game.result;
    const moves = moveRecords.value.map((move) => ({ ...move }));
    const winner = result?.type === 'win' ? result.winner : null;
    const winnerPiecesRemaining = winner === null
      ? null
      : snapshot.value.board.filter((piece) => piece === winner).length;
    const winnerPiecesLost = winner === null
      ? null
      : moves.filter((move) => move.player !== winner && move.remove !== null).length;
    void matchRepository.save({
      id,
      startedAt: activeMatchStartedAt.value || Date.now(),
      finishedAt: Date.now(),
      result,
      moves,
      mode: mode.value,
      difficulty: difficulty.value,
      humanColor: humanColor.value,
      winnerPiecesRemaining,
      winnerPiecesLost,
    }).catch((error: unknown) => {
      recordedMatchIds.delete(id);
      actionMessage.value = error instanceof Error ? error.message : '对局统计保存失败。';
    });
  }
  hintTask.value?.cancel();
  hintTask.value = null;
  hintMove.value = null;
  hintMessage.value = '';
});

onBeforeUnmount(() => {
  persistActivePlayRecovery();
  globalThis.document.removeEventListener('keydown', handlePlayShortcut);
  globalThis.document.removeEventListener('jiuziqi:more-action', handleMoreAction);
  globalThis.removeEventListener('pagehide', handlePlayPageHide);
  globalThis.document.removeEventListener('visibilitychange', handlePlayVisibilityChange);
  if (clockTimer !== null) globalThis.clearInterval(clockTimer);
  clockTimer = null;
  stopRecoveryWatch();
  hintTask.value?.cancel();
  hintTask.value = null;
  if (openingTimer !== null) globalThis.clearTimeout(openingTimer);
});
</script>

<template>
  <section v-if="!gameStarted" class="play-setup-overlay" role="dialog" aria-modal="true" aria-labelledby="play-setup-title">
    <div class="play-setup-card">
      <header class="play-setup-header">
        <button type="button" class="play-back-button" aria-label="返回分析" @click="router.push('/analysis')">‹</button>
        <div>
          <p class="eyebrow">九子棋 AI / PLAY</p>
          <h1 id="play-setup-title">对弈设置</h1>
        </div>
      </header>
      <p v-if="actionMessage" class="challenge-message" role="status">{{ actionMessage }}</p>
      <section class="play-setup-field">
        <h2>选择对弈方式</h2>
        <div class="play-choice-group" role="group" aria-label="对弈模式">
          <button
            v-for="option in modeOptions"
            :key="option.value"
            type="button"
            class="play-choice-button"
            :aria-pressed="mode === option.value"
            @click="play.setMode(option.value)"
          >{{ option.label }}</button>
        </div>
      </section>
      <template v-if="mode === 'ai'">
        <section class="play-setup-field">
          <h2>难度等级</h2>
          <div class="play-choice-group difficulty-choice-group" role="group" aria-label="难度等级">
            <button
              v-for="option in difficultyOptions"
              :key="option.value"
              type="button"
              class="play-choice-button"
              :aria-pressed="difficulty === option.value"
              @click="play.setDifficulty(option.value)"
            >{{ option.label }}</button>
          </div>
        </section>
        <section class="play-setup-field">
          <h2>执子选择</h2>
          <div class="play-choice-group" role="group" aria-label="执子选择">
            <button
              v-for="option in colorOptions"
              :key="option.value"
              type="button"
              class="play-choice-button"
              :aria-pressed="humanColorChoice === option.value"
              @click="play.setHumanColorChoice(option.value)"
            >{{ option.label }}</button>
          </div>
        </section>
        <p v-if="!hasRecovery" class="play-color-summary">本局你执{{ humanColorLabel }}，引擎执{{ humanColor === 'red' ? '黑方' : '红方' }}。</p>
      </template>
      <p v-else class="muted">本地双人模式：红方先手，双方轮流操作。</p>
      <p v-if="!recoveryChecked" class="muted" role="status">正在检查上一局自动存档…</p>
      <p v-else-if="recoveryCheckFailed" class="error-text" role="alert">{{ actionMessage }} 请重试检查，避免误覆盖上一局。</p>
      <button v-if="recoveryCheckFailed" type="button" class="secondary-button" @click="checkRecovery">重试检查</button>
      <p v-if="hasRecovery" class="recovery-note" role="status">检测到上一局未完成的对局，可以继续，也可以开始新局。</p>
      <div class="play-setup-actions">
        <button v-if="hasRecovery" type="button" class="secondary-button" @click="continueGame">继续上一局</button>
        <button type="button" class="primary-button" :disabled="!recoveryChecked || recoveryCheckFailed" @click="startNewGame">下棋</button>
      </div>
      <p v-if="playEngineError" class="error-text">{{ playEngineError }}</p>
      <p class="muted play-setup-footnote">开始新局会覆盖未完成的自动存档；已手动保存的棋谱不会受影响。</p>
    </div>
  </section>

  <section v-else class="workspace-page">
    <div class="page-heading">
      <div class="play-page-heading">
        <button type="button" class="play-back-button" aria-label="返回分析" @click="returnToAnalysis">‹</button>
        <div>
          <p class="eyebrow">WORKSPACE / PLAY</p>
          <h1>{{ modeLabel }}</h1>
          <p class="muted">对局进行中，棋谱与状态会自动保存。</p>
        </div>
      </div>
      <span class="state-chip">{{ turnLabel }} · {{ phaseLabel }}</span>
    </div>

    <div class="feature-toolbar play-toolbar" aria-label="对弈操作">
      <button type="button" @click="returnToSettings">设置</button>
      <button type="button" @click="startNewGame">新局</button>
      <button type="button" :disabled="!game.canUndo" @click="undoMove">悔棋</button>
      <button type="button" :disabled="game.isOver || playIsThinking || Boolean(hintTask)" @click="requestHint">提示</button>
      <button type="button" :disabled="game.isOver || game.steps === 0" @click="resignGame">认输</button>
      <div class="play-options-anchor">
        <button type="button" aria-haspopup="menu" :aria-expanded="optionsOpen" @click="optionsOpen = !optionsOpen">选项</button>
        <div v-if="optionsOpen" class="play-options-menu" role="menu" aria-label="对局选项">
          <button type="button" role="menuitem" @click="optionsOpen = false; startNewGame()">重新开始本局</button>
          <button type="button" role="menuitem" @click="showMoveList = !showMoveList; optionsOpen = false">{{ showMoveList ? '隐藏棋谱' : '显示棋谱' }}</button>
          <button type="button" role="menuitem" :disabled="game.isOver || game.steps === 0" @click="agreeDraw">求和</button>
          <button type="button" role="menuitem" @click="returnToSettings">返回对弈设置</button>
          <button type="button" role="menuitem" @click="returnToAnalysis">返回分析主页</button>
        </div>
      </div>
      <span role="status">{{ hasRecovery ? "检测到上一局自动存档。" : "" }} {{ actionMessage }} {{ hintMessage }}</span>
    </div>
    <div class="play-session-meta">
      <strong>{{ modeLabel }}</strong>
      <span v-if="mode === 'ai'">难度：{{ difficultyLabel }}</span>
      <span v-if="mode === 'ai'">你执{{ humanColorLabel }} · 引擎执{{ humanColor === 'red' ? '黑方' : '红方' }}</span>
      <span v-else>红方先手 · 双方轮流操作</span>
      <span v-if="snapshot.timeLimit > 0" class="play-clock" aria-label="双方剩余时间">红方 {{ formatClock(clockRemaining[0]) }} · 黑方 {{ formatClock(clockRemaining[1]) }}</span>
    </div>
    <div class="play-layout" :class="{ 'play-layout--moves-hidden': !showMoveList }">
      <aside v-if="showMoveList" class="move-panel play-move-panel" aria-label="对局棋谱">
        <div class="move-panel-head"><h2>对局棋谱</h2><span class="move-count">{{ moveRecords.length }} 步</span></div>
        <div class="move-list">
          <div v-for="row in moveRows" :key="row.number" class="move-row">
            <span class="move-number">{{ row.number }}</span>
            <span class="move-cell">{{ formatMove(row.red) }}</span>
            <span class="move-cell">{{ formatMove(row.black) }}</span>
          </div>
          <p v-if="moveRows.length === 0" class="move-empty">开始对局后，着法会显示在这里。</p>
        </div>
      </aside>
      <section class="board-region" aria-label="对弈棋盘">
        <div class="analysis-toolbar">
          <button type="button" @click="workspace.flipBoard()">翻转棋盘</button>
          <label>棋局名称 <input v-model="saveName" maxlength="60" /></label>
          <button type="button" :disabled="saving" @click="saveCurrentGame(game.serialize())">保存棋局</button>
          <button v-if="savedGameId" type="button" @click="openSavedReplay">查看棋谱</button>
          <span role="status">{{ saveMessage }}</span>
        </div>
        <div v-if="faceToFaceMessage" class="face-to-face-turn" role="status">{{ faceToFaceMessage }}</div>
        <BoardCanvas
          :snapshot="snapshot"
          :flipped="boardFlipped"
          :show-coordinates="preferences.coordinates"
          :piece-patterns="preferences.piecePatterns"
          :selected-point="selectedPoint"
          :last-move-point="lastMovePoint"
          :legal-moves="legalMoves"
          :legal-removals="legalRemovals"
          :threat-points="visibleThreatPoints"
          :arrows="hintArrows"
          :disabled="phase === 'finished' || shouldPlayAiMove"
          @point-click="handlePlayPointClick"
        />
        <div class="board-status" aria-live="polite">
          <strong>{{ turnLabel }}</strong>
          <span>{{ phaseLabel }}</span>
          <span>红 {{ redPieces }} / 黑 {{ blackPieces }}</span>
          <span v-if="playIsThinking">引擎思考中…</span>
          <span v-if="hintMessage">{{ hintMessage }}</span>
          <span v-if="playEngineError" class="error-text">{{ playEngineError }}</span>
          <button v-if="playEngineError" type="button" @click="retryPlayEngine()">重试引擎</button>
          <strong v-if="resultLabel" class="game-result">{{ resultLabel }}</strong>
          <button v-if="game.isOver && !resultOverlayVisible" type="button" class="secondary-button" @click="resultOverlayVisible = true">查看结果</button>
        </div>
      </section>


    </div>

    <div v-if="showOpening" class="play-opening-overlay" role="status" aria-live="polite">
      <span>开局</span>
    </div>

    <div v-if="game.isOver && resultOverlayVisible" class="play-result-overlay" role="dialog" aria-modal="true" aria-label="对局结果">
      <section class="play-result-card" :class="'result-' + resultTone">
        <span class="result-emblem" aria-hidden="true">{{ resultTone === 'win' ? '★' : resultTone === 'loss' ? '✦' : '◇' }}</span>
        <p class="eyebrow">九子棋 AI / RESULT</p>
        <h2>{{ resultLabel }}</h2>
        <p class="result-message">{{ resultMessage }}</p>
        <div class="result-actions">
          <button type="button" class="secondary-button" @click="resultOverlayVisible = false">查看棋盘</button>
          <button type="button" class="primary-button" @click="startNewGame">再来一局</button>
          <button type="button" class="secondary-button" @click="gameStarted = false">返回设置</button>
          <button type="button" class="secondary-button" @click="router.push('/analysis')">返回主页</button>
        </div>
      </section>
    </div>
  </section>
</template>
