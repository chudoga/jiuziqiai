<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue';
import { storeToRefs } from 'pinia';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { useAnalysisStore } from '../../stores/analysisStore';
import { useHomeEngineStore } from '../../stores/homeEngineStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { useEngineRuntimeStore } from '../../stores/engineRuntimeStore';
import { useAutoEngineTurn } from '../../engine/useAutoEngineTurn';
import type { AnalysisLine } from '../../engine/search';
import type { TaskHandle } from '../../engine/client';
import { useUiPreferences } from '../../services/uiPreferences';
import { useGamePersistence } from '../../services/useGamePersistence';

const { game, snapshot, phase, selectedPoint, legalMoves, legalRemovals, threatPoints, handlePointClick } =
  useGameBoardInteraction();
const homeEngine = useHomeEngineStore();
const analysis = useAnalysisStore();
const workspace = useWorkspaceStore();
const runtime = useEngineRuntimeStore();
const { aiMask } = storeToRefs(homeEngine);
const {
  enabled,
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
const visibleThreatPoints = computed(() => preferences.value.threatWarning ? threatPoints.value : []);
const { status: engineStatus } = storeToRefs(runtime);
const { revision } = storeToRefs(game);

const phaseLabel = computed(() => {
  if (phase.value === 'placing') return '摆子阶段';
  if (phase.value === 'moving') return '移动阶段';
  if (phase.value === 'removing') return '吃子阶段';
  return '本局结束';
});
const turnLabel = computed(() => (snapshot.value.turn === 1 ? '红方行棋' : '黑方行棋'));
const redPieces = computed(() => snapshot.value.board.filter((cell) => cell === 1).length);
const blackPieces = computed(() => snapshot.value.board.filter((cell) => cell === 2).length);
const shouldHomeMove = computed(
  () => !game.isOver && Boolean(aiMask.value & (snapshot.value.turn === 1 ? 1 : 2)),
);
const masterLevel = computed(() => 4);
const { isThinking: homeIsThinking, error: homeEngineError, retry: retryHomeEngine } =
  useAutoEngineTurn(shouldHomeMove, masterLevel);
const arrows = computed(() =>
  showArrows.value
    ? (lines.value[0]?.pv ?? [])
        .filter((move) => move.from >= 0 && move.to >= 0)
        .map((move) => ({ from: move.from, to: move.to }))
    : [],
);

let analysisTask: TaskHandle<AnalysisLine[]> | null = null;

function cancelAnalysis(): void {
  const task = analysisTask;
  analysisTask = null;
  if (task) runtime.cancel(task.id);
  analysis.setAnalyzing(false);
}

function runAnalysis(): void {
  cancelAnalysis();
  if (!enabled.value || game.isOver) {
    analysis.clear();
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
      if (revision.value === expectedRevision && enabled.value) analysis.setLines(result);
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

const stopAnalysisWatch = watch(
  [enabled, revision, multiPV, depth, timeBudgetMs],
  runAnalysis,
  { immediate: true },
);

onBeforeUnmount(() => {
  stopAnalysisWatch();
  cancelAnalysis();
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

function formatScore(score: number): string {
  if (score >= 900_000) return '胜势';
  if (score <= -900_000) return '败势';
  const value = score / 100;
  return (value >= 0 ? '+' : '') + value.toFixed(2);
}
</script>

<template>
  <section class="workspace-page" aria-labelledby="analysis-title">
    <div class="page-heading">
      <div>
        <p class="eyebrow">WORKSPACE / ANALYSIS</p>
        <h1 id="analysis-title">分析主页</h1>
        <p class="muted">分析计算在独立 Worker 中运行，不会自动修改棋局。</p>
      </div>
      <span class="state-chip">分析模式：{{ enabled ? '开启' : '关闭' }}</span>
    </div>

    <div class="analysis-toolbar" aria-label="棋局操作">
      <button type="button" @click="game.newGame()">新局</button>
      <button type="button" @click="workspace.flipBoard()">翻转棋盘</button>
      <button type="button" :aria-pressed="enabled" @click="analysis.setEnabled(!enabled)">
        分析模式
      </button>
      <label>棋局名称 <input v-model="saveName" maxlength="60" /></label>
      <button type="button" :disabled="saving" @click="saveCurrentGame(game.serialize())">保存棋局</button>
      <button v-if="savedGameId" type="button" @click="openSavedReplay">查看棋谱</button>
      <span role="status">{{ saveMessage }}</span>
    </div>

    <div class="analysis-layout">
      <section class="board-region" aria-label="九子棋棋盘">
        <BoardCanvas
          :snapshot="snapshot"
          :flipped="boardFlipped"
          :selected-point="selectedPoint"
          :legal-moves="legalMoves"
          :legal-removals="legalRemovals"
          :threat-points="visibleThreatPoints"
          :arrows="arrows"
          :disabled="phase === 'finished' || shouldHomeMove"
          :show-coordinates="preferences.coordinates"
          @point-click="handlePointClick"
        />
        <div class="board-status" aria-live="polite">
          <strong>{{ turnLabel }}</strong>
          <span>{{ phaseLabel }}</span>
          <span>红 {{ redPieces }} / 黑 {{ blackPieces }}</span>
          <span>红手中 {{ snapshot.inHand[1] }} · 黑手中 {{ snapshot.inHand[2] }}</span>
          <span v-if="homeIsThinking">主页引擎思考中…</span>
          <span v-if="homeEngineError" class="error-text">{{ homeEngineError }}</span>
          <button v-if="homeEngineError" type="button" @click="retryHomeEngine()">重试引擎</button>
        </div>
      </section>

      <aside class="engine-panel">
        <h2>主页引擎</h2>
        <p class="muted">主页偏好独立于对弈设置；选中执红/黑后由引擎控制对应一方。</p>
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

        <section class="analysis-controls">
          <h3>实时分析</h3>
          <label>
            Multi-PV
            <select :value="multiPV" :disabled="!enabled" @change="updateMultiPV">
              <option v-for="count in [1, 2, 3, 4, 5]" :key="count" :value="count">
                {{ count }} 条
              </option>
            </select>
          </label>
          <label>
            搜索深度
            <input :value="depth" type="number" min="1" max="32" :disabled="!enabled" @change="updateDepth">
          </label>
          <label>
            时间预算（毫秒）
            <input :value="timeBudgetMs" type="number" min="100" max="120000" :disabled="!enabled" @change="updateTimeBudget">
          </label>
          <label class="inline-check">
            <input :checked="showArrows" type="checkbox" :disabled="!enabled" @change="updateArrows">
            显示最佳变例箭头
          </label>
        </section>

        <section v-if="enabled" class="analysis-results" aria-live="polite">
          <p v-if="isAnalyzing" class="muted">引擎分析中…</p>
          <p v-else-if="lines.length === 0" class="muted">暂无分析结果</p>
          <div v-for="(line, index) in lines" :key="index" class="analysis-line">
            <strong>PV {{ index + 1 }}</strong>
            <span>{{ formatScore(line.score) }}</span>
            <span>深度 {{ line.depth }}</span>
            <span>{{ line.nodes.toLocaleString() }} 节点</span>
          </div>
        </section>
      </aside>
    </div>
  </section>
</template>
