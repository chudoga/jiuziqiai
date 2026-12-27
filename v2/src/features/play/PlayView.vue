/* global Event, HTMLSelectElement */
<script setup lang="ts">
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { usePlayStore } from '../../stores/playStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';

const { game, snapshot, phase, selectedPoint, legalMoves, legalRemovals, threatPoints, handlePointClick } =
  useGameBoardInteraction();
const play = usePlayStore();
const workspace = useWorkspaceStore();
const { difficulty, mode, aiMask } = storeToRefs(play);
const { boardFlipped } = storeToRefs(workspace);
const turnLabel = computed(() => (snapshot.value.turn === 1 ? '红方行棋' : '黑方行棋'));
const phaseLabel = computed(() => {
  if (phase.value === 'placing') return '摆子阶段';
  if (phase.value === 'moving') return '移动阶段';
  if (phase.value === 'removing') return '吃子阶段';
  return '本局结束';
});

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
          <button type="button" @click="game.newGame()">新局</button>
          <button type="button" @click="workspace.flipBoard()">翻转棋盘</button>
        </div>
        <BoardCanvas
          :snapshot="snapshot"
          :flipped="boardFlipped"
          :selected-point="selectedPoint"
          :legal-moves="legalMoves"
          :legal-removals="legalRemovals"
          :threat-points="threatPoints"
          :disabled="phase === 'finished'"
          @point-click="handlePointClick"
        />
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
        <p class="muted">当前设置只影响对弈会话；AI 自动行棋将在阶段 7 接入。</p>
      </aside>
    </div>
  </section>
</template>
