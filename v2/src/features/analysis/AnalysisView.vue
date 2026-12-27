<script setup lang="ts">
import { computed } from 'vue';
import { storeToRefs } from 'pinia';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { useAnalysisStore } from '../../stores/analysisStore';
import { useHomeEngineStore } from '../../stores/homeEngineStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useEngineRuntimeStore } from '../../stores/engineRuntimeStore';

const { game, snapshot, phase, selectedPoint, legalMoves, legalRemovals, threatPoints, handlePointClick } =
  useGameBoardInteraction();
const homeEngine = useHomeEngineStore();
const analysis = useAnalysisStore();
const workspace = useWorkspaceStore();
const runtime = useEngineRuntimeStore();
const { aiMask } = storeToRefs(homeEngine);
const { enabled } = storeToRefs(analysis);
const { boardFlipped } = storeToRefs(workspace);
const { status: engineStatus } = storeToRefs(runtime);

const phaseLabel = computed(() => {
  if (phase.value === 'placing') return '摆子阶段';
  if (phase.value === 'moving') return '移动阶段';
  if (phase.value === 'removing') return '吃子阶段';
  return '本局结束';
});
const turnLabel = computed(() => (snapshot.value.turn === 1 ? '红方行棋' : '黑方行棋'));
const redPieces = computed(() => snapshot.value.board.filter((cell) => cell === 1).length);
const blackPieces = computed(() => snapshot.value.board.filter((cell) => cell === 2).length);
</script>

<template>
  <section class="workspace-page" aria-labelledby="analysis-title">
    <div class="page-heading">
      <div>
        <p class="eyebrow">WORKSPACE / ANALYSIS</p>
        <h1 id="analysis-title">分析主页</h1>
        <p class="muted">九子棋 2.0 棋盘与规则核心已接入。</p>
      </div>
      <span class="state-chip">分析模式：{{ enabled ? '开启' : '关闭' }}</span>
    </div>

    <div class="analysis-toolbar" aria-label="棋局操作">
      <button type="button" @click="game.newGame()">新局</button>
      <button type="button" @click="workspace.flipBoard()">翻转棋盘</button>
      <button type="button" :aria-pressed="enabled" @click="analysis.setEnabled(!enabled)">
        分析模式
      </button>
    </div>

    <div class="analysis-layout">
      <section class="board-region" aria-label="九子棋棋盘">
        <BoardCanvas
          :snapshot="snapshot"
          :flipped="boardFlipped"
          :selected-point="selectedPoint"
          :legal-moves="legalMoves"
          :legal-removals="legalRemovals"
          :threat-points="threatPoints"
          :disabled="phase === 'finished'"
          show-coordinates
          @point-click="handlePointClick"
        />
        <div class="board-status" aria-live="polite">
          <strong>{{ turnLabel }}</strong>
          <span>{{ phaseLabel }}</span>
          <span>红 {{ redPieces }} / 黑 {{ blackPieces }}</span>
          <span>红手中 {{ snapshot.inHand[1] }} · 黑手中 {{ snapshot.inHand[2] }}</span>
        </div>
      </section>

      <aside class="engine-panel">
        <h2>主页引擎</h2>
        <p class="muted">主页偏好独立保存，不受对弈设置影响。</p>
        <div class="preference-row">
          <button
            type="button"
            :aria-pressed="Boolean(aiMask & 1)"
            @click="homeEngine.setColorEnabled('red', !(aiMask & 1))"
          >
            引擎执红
          </button>
          <button
            type="button"
            :aria-pressed="Boolean(aiMask & 2)"
            @click="homeEngine.setColorEnabled('black', !(aiMask & 2))"
          >
            引擎执黑
          </button>
        </div>
        <dl class="engine-status">
          <div><dt>引擎状态</dt><dd>{{ engineStatus }}</dd></div>
          <div><dt>主页偏好掩码</dt><dd data-testid="home-ai-mask">{{ aiMask }}</dd></div>
          <div><dt>当前局面步数</dt><dd>{{ game.steps }}</dd></div>
        </dl>
        <p class="muted">引擎分析和 Multi-PV 展示将在业务接入阶段完成。</p>
      </aside>
    </div>
  </section>
</template>
