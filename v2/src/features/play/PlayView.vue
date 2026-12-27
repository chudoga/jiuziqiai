<script setup lang="ts">
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { usePlayStore } from '../../stores/playStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useAutoEngineTurn } from '../../engine/useAutoEngineTurn';
import { useUiPreferences } from '../../services/uiPreferences';
import { useGamePersistence } from '../../services/useGamePersistence';

const { game, snapshot, phase, selectedPoint, legalMoves, legalRemovals, threatPoints, handlePointClick } =
  useGameBoardInteraction();
const play = usePlayStore();
const workspace = useWorkspaceStore();
const { difficulty, mode, aiMask } = storeToRefs(play);
const { boardFlipped } = storeToRefs(workspace);
const { preferences } = useUiPreferences();
const { saveName, saveMessage, savedGameId, saving, saveCurrentGame, openSavedReplay } = useGamePersistence('对弈棋局');
const visibleThreatPoints = computed(() => preferences.value.threatWarning ? threatPoints.value : []);
const shouldPlayAiMove = computed(
  () =>
    mode.value === 'ai' &&
    !game.isOver &&
    Boolean(aiMask.value & (snapshot.value.turn === 1 ? 1 : 2)),
);
const aiLevel = computed(() =>
  difficulty.value === 'beginner' ? 0 : difficulty.value === 'intermediate' ? 2 : 4,
);
const { isThinking: playIsThinking, error: playEngineError, retry: retryPlayEngine } =
  useAutoEngineTurn(shouldPlayAiMove, aiLevel);
const turnLabel = computed(() => (snapshot.value.turn === 1 ? '红方行棋' : '黑方行棋'));
const redPieces = computed(() => snapshot.value.board.filter((cell) => cell === 1).length);
const blackPieces = computed(() => snapshot.value.board.filter((cell) => cell === 2).length);
const phaseLabel = computed(() => {
  if (phase.value === 'placing') return '摆子阶段';
  if (phase.value === 'moving') return '移动阶段';
  if (phase.value === 'removing') return '吃子阶段';
  return '本局结束';
});

function startNewGame(): void {
  if (game.steps > 0 && !game.isOver &&
      !window.confirm('当前对局尚未结束。开始新局将清除当前未保存的棋局，已保存的棋谱不会受影响。确定继续吗？')) {
    return;
  }
  game.newGame();
}

function updateMode(event: Event): void {
  play.setMode((event.target as HTMLSelectElement).value as 'ai' | 'local-two-player');
}

function updateDifficulty(event: Event): void {
  play.setDifficulty((event.target as HTMLSelectElement).value as 'beginner' | 'intermediate' | 'master');
}

function updateAiMask(event: Event): void {
  play.setAiMask(Number((event.target as HTMLSelectElement).value));
}
</script>

<template>
  <section class="workspace-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">WORKSPACE / PLAY</p>
        <h1>对弈</h1>
        <p class="muted">对弈会话拥有独立设置，不会改写分析主页的引擎执红/执黑偏好。</p>
      </div>
      <span class="state-chip">{{ turnLabel }} · {{ phaseLabel }}</span>
    </div>

    <div class="play-layout">
      <section class="board-region" aria-label="对弈棋盘">
        <div class="analysis-toolbar">
          <button type="button" @click="startNewGame">新局</button>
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
            <option value="beginner">入门</option>
            <option value="intermediate">高手</option>
            <option value="master">大师</option>
          </select>
        </label>
        <label>
          对弈 AI 控制位
          <select :value="aiMask" @change="updateAiMask">
            <option :value="0">双方关闭</option>
            <option :value="1">AI 执红</option>
            <option :value="2">AI 执黑</option>
            <option :value="3">双方 AI</option>
          </select>
        </label>
        <p v-if="playIsThinking" class="muted" aria-live="polite">引擎思考中…</p>
        <p v-if="playEngineError" class="error-text">{{ playEngineError }}</p>
        <button v-if="playEngineError" type="button" @click="retryPlayEngine()">重试引擎</button>
        <p class="muted">当前设置只影响对弈会话，不会改写主页引擎偏好。</p>
      </aside>
    </div>
  </section>
</template>
