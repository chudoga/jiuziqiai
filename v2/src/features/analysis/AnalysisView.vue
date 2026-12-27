<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { useHomeEngineStore } from '../../stores/homeEngineStore';

const homeEngine = useHomeEngineStore();
const { aiMask } = storeToRefs(homeEngine);
</script>

<template>
  <section class="workspace-page" aria-labelledby="analysis-title">
    <div class="page-heading">
      <div>
        <p class="eyebrow">WORKSPACE / ANALYSIS</p>
        <h1 id="analysis-title">分析主页</h1>
        <p class="muted">2.0 工程骨架已启动。棋局核心、棋盘和引擎将在后续阶段逐步迁移。</p>
      </div>
      <span class="state-chip">分析模式：关闭</span>
    </div>

    <div class="analysis-layout">
      <section class="board-placeholder" aria-label="棋盘迁移占位区域">
        <div class="board-inner">
          <span class="board-symbol">九</span>
          <strong>棋盘模块待迁移</strong>
          <span>当前阶段不加载 1.17 运行时代码</span>
        </div>
      </section>

      <aside class="engine-panel">
        <h2>主页引擎偏好</h2>
        <p class="muted">此设置只属于分析主页，不与对弈设置共享。</p>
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
        <p class="muted" data-testid="home-ai-mask">当前偏好：{{ aiMask }}</p>
      </aside>
    </div>
  </section>
</template>
