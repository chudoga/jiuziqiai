<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';
import { RouterLink, RouterView } from 'vue-router';
import PwaUpdatePrompt from '../pwa/PwaUpdatePrompt.vue';

const appError = ref('');
onErrorCaptured((error) => {
  appError.value = error instanceof Error ? error.message : '页面发生未知错误。';
  return false;
});
function reloadPage(): void {
  globalThis.location.reload();
}

const navigation = [
  { label: '分析', to: '/analysis' },
  { label: '对弈', to: '/play' },
  { label: '题库', to: '/puzzles' },
  { label: '摆局', to: '/editor' },
  { label: '棋谱', to: '/replay/demo' },
  { label: '研究', to: '/research/demo' },
  { label: '设置', to: '/settings' },
] as const;
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <RouterLink class="brand" to="/analysis" aria-label="九子棋 AI 2.0 首页">
        <span class="brand-mark">九</span>
        <span>九子棋 AI <small>2.0</small></span>
      </RouterLink>
      <nav class="main-nav" aria-label="主导航">
        <RouterLink
          v-for="item in navigation"
          :key="item.to"
          :to="item.to"
          class="nav-link"
        >
          {{ item.label }}
        </RouterLink>
      </nav>
      <span class="build-label">独立开发版</span>
    </header>

    <main class="main-content">
      <section v-if="appError" class="app-error" role="alert">
        <h2>页面暂时无法正常显示</h2>
        <p>{{ appError }}</p>
        <button type="button" @click="reloadPage">重新加载</button>
      </section>
      <RouterView v-else />
    </main>
    <PwaUpdatePrompt />
  </div>
</template>
