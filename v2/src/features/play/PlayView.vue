<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { Game } from '../../domain/game';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { usePlayStore } from '../../stores/playStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useAutoEngineTurn } from '../../engine/useAutoEngineTurn';
import { useUiPreferences } from '../../services/uiPreferences';
import { useGamePersistence } from '../../services/useGamePersistence';

const { game, snapshot, phase, selectedPoint, legalMoves, legalRemovals, threatPoints, handlePointClick } =
  useGameBoardInteraction('play');
const play = usePlayStore();
const workspace = useWorkspaceStore();
const { difficulty, mode, aiMask, humanColorChoice, humanColor } = storeToRefs(play);
const { boardFlipped } = storeToRefs(workspace);
const { revision } = storeToRefs(game);
const { preferences } = useUiPreferences();
const { saveName, saveMessage, savedGameId, saving, saveCurrentGame, openSavedReplay, saveRecovery, loadRecovery, clearRecovery } = useGamePersistence('对弈棋局');
const hasRecovery = ref(false);
let recoveryQueue = Promise.resolve();
const visibleThreatPoints = computed(() => preferences.value.threatWarning ? threatPoints.value : []);
const shouldPlayAiMove = computed(
  () =>
    mode.value === 'ai' &&
    !game.isOver &&
    Boolean(aiMask.value & (snapshot.value.turn === 1 ? 1 : 2)),
);
const aiLevel = computed(() =>
  difficulty.value === 'beginner' ? 0 : difficulty.value === 'novice' ? 1 : difficulty.value === 'intermediate' ? 2 : difficulty.value === 'advanced' ? 3 : 4,
);
const { isThinking: playIsThinking, error: playEngineError, retry: retryPlayEngine } =
  useAutoEngineTurn(shouldPlayAiMove, aiLevel, 'play');
const turnLabel = computed(() => (snapshot.value.turn === 1 ? '红方行棋' : '黑方行棋'));
const moveRecords = computed(() => Game.deserialize(game.serialize()).records);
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
const actionMessage = ref('');
const redPieces = computed(() => snapshot.value.board.filter((cell) => cell === 1).length);
const blackPieces = computed(() => snapshot.value.board.filter((cell) => cell === 2).length);
const phaseLabel = computed(() => {
  if (phase.value === 'placing') return '摆子阶段';
  if (phase.value === 'moving') return '移动阶段';
  if (phase.value === 'removing') return '吃子阶段';
  return '本局结束';
});

async function startNewGame(): Promise<void> {
  if ((game.steps > 0 && !game.isOver) || hasRecovery.value) {
    if (!globalThis.confirm('检测到未完成的对局。开始新局将覆盖上一局自动存档，已手动保存的棋谱不受影响。确定开始新局吗？')) return;
  }
  await clearRecovery();
  hasRecovery.value = false;
  play.resolveRandomHumanColor();
  game.newGame();
  actionMessage.value = '新局已开始。';
}

function updateMode(event: Event): void {
  play.setMode((event.target as HTMLSelectElement).value as 'ai' | 'local-two-player');
}

function updateDifficulty(event: Event): void {
  play.setDifficulty((event.target as HTMLSelectElement).value as 'beginner' | 'novice' | 'intermediate' | 'advanced' | 'master');
}

async function continueGame(): Promise<void> {
  try {
    const serialized = await loadRecovery();
    if (!serialized) {
      hasRecovery.value = false;
      actionMessage.value = '没有找到可恢复的未完成对局。';
      return;
    }
    game.loadSerialized(serialized);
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

function resignGame(): void {
  if (game.isOver || !globalThis.confirm('确定认输并结束当前对局吗？')) return;
  if (game.resign()) actionMessage.value = '本局已认输。';
}

function formatMove(record: (typeof moveRecords.value)[number] | null | undefined): string {
  if (!record) return '—';
  return record.kind === 'place'
    ? '落子 ' + (record.to + 1)
    : (Number(record.from) + 1) + ' → ' + (record.to + 1);
}

function updateHumanColor(event: Event): void {
  play.setHumanColorChoice((event.target as HTMLSelectElement).value as 'red' | 'random' | 'black');
}

const humanColorLabel = computed(() => humanColor.value === 'red' ? '红方' : '黑方');

const stopRecoveryWatch = watch(revision, () => {
  recoveryQueue = recoveryQueue.then(async () => {
    if (game.steps > 0 && !game.isOver) await saveRecovery(game.serialize());
    else if (game.isOver) await clearRecovery();
  }).catch((error: unknown) => {
    actionMessage.value = error instanceof Error ? error.message : '自动存档失败。';
  });
});

onMounted(async () => {
  play.resolveRandomHumanColor();
  try { hasRecovery.value = Boolean(await loadRecovery()); }
  catch (error) { actionMessage.value = error instanceof Error ? error.message : '无法检查上一局自动存档。'; }
});

onBeforeUnmount(() => stopRecoveryWatch());
</script>

<template>
  <section class="workspace-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">WORKSPACE / PLAY</p>
        <h1>人机对弈</h1>
        <p class="muted">选择难度与执棋方，开始九子棋对局。</p>
      </div>
      <span class="state-chip">{{ turnLabel }} · {{ phaseLabel }}</span>
    </div>

    <div class="feature-toolbar play-toolbar" aria-label="对弈操作">
      <button type="button" @click="startNewGame">新局</button>
      <button type="button" @click="continueGame" :disabled="!hasRecovery">继续上一局</button>
      <button type="button" :disabled="!game.canUndo" @click="undoMove">悔棋</button>
      <button type="button" :disabled="game.isOver || game.steps === 0" @click="resignGame">认输</button>
      <span role="status">{{ hasRecovery ? "检测到上一局自动存档。" : "" }} {{ actionMessage }}</span>
    </div>
    <div class="play-layout">
      <aside class="move-panel play-move-panel" aria-label="对局棋谱">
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
        <BoardCanvas
          :snapshot="snapshot"
          :flipped="boardFlipped"
          :show-coordinates="preferences.coordinates"
          :selected-point="selectedPoint"
          :legal-moves="legalMoves"
          :legal-removals="legalRemovals"
          :threat-points="visibleThreatPoints"
          :disabled="phase === 'finished' || shouldPlayAiMove"
          @point-click="handlePointClick"
        />
        <div class="board-status" aria-live="polite">
          <strong>{{ turnLabel }}</strong>
          <span>{{ phaseLabel }}</span>
          <span>红 {{ redPieces }} / 黑 {{ blackPieces }}</span>
          <span v-if="playIsThinking">引擎思考中…</span>
          <strong v-if="resultLabel" class="game-result">{{ resultLabel }}</strong>
        </div>
      </section>

      <aside class="settings-card">
        <h2>对弈设置</h2>
        <label>
          对弈模式
          <select :value="mode" @change="updateMode">
            <option value="ai">人机对弈</option>
            <option value="local-two-player">本地双人</option>
          </select>
        </label>
        <label>
          难度
          <select :value="difficulty" @change="updateDifficulty">
            <option value="beginner">菜鸟</option>
            <option value="novice">初级</option>
            <option value="intermediate">中级</option>
            <option value="advanced">高手</option>
            <option value="master">大师</option>
          </select>
        </label>
        <label v-if="mode === 'ai'">
          执子选择
          <select aria-label="执子选择" :value="humanColorChoice" @change="updateHumanColor">
            <option value="red">红</option>
            <option value="random">随机</option>
            <option value="black">黑</option>
          </select>
        </label>
        <p v-if="mode === 'ai'" class="muted">本局你执{{ humanColorLabel }}，引擎执{{ humanColor === 'red' ? '黑方' : '红方' }}。</p>
        <p v-else class="muted">本地双人模式：红方先手，双方轮流操作。</p>
        <p v-if="playIsThinking" class="muted" aria-live="polite">引擎思考中…</p>
        <p v-if="playEngineError" class="error-text">{{ playEngineError }}</p>
        <button v-if="playEngineError" type="button" @click="retryPlayEngine()">重试引擎</button>
        <p class="muted">当前难度：{{ difficulty === 'beginner' ? '菜鸟' : difficulty === 'novice' ? '初级' : difficulty === 'intermediate' ? '中级' : difficulty === 'advanced' ? '高手' : '大师' }}</p>
        <p class="muted">当前设置只影响对弈会话，不会改写主页引擎偏好。</p>
      </aside>
    </div>
  </section>
</template>
