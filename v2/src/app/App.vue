<script setup lang="ts">
import { computed, onErrorCaptured, ref } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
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
  { label: '分析', to: '/analysis', icon: '◉' },
  { label: '对弈', to: '/play', icon: '♟' },
  { label: '题库', to: '/puzzles', icon: '▤' },
  { label: '摆局', to: '/editor', icon: '⌘' },
  { label: '棋谱', to: '/replay/demo', icon: '☷' },
  { label: '研究', to: '/research/demo', icon: '⌕' },
  { label: '设置', to: '/settings', icon: '⚙' },
] as const;
const route = useRoute();
const activeTitle = computed(() => {
  if (route.path.startsWith('/replay')) return '棋谱回放';
  if (route.path.startsWith('/research')) return '研究工作区';
  return navigation.find((item) => item.to === route.path)?.label ?? '分析';
});
</script>

<template>
  <div class="app-shell">
    <aside class="side-rail" aria-label="应用导航">
      <RouterLink class="rail-brand" to="/analysis" aria-label="九子棋 AI 2.1 首页" title="九子棋 AI 2.1">九</RouterLink>
      <nav class="rail-nav" aria-label="主导航">
        <RouterLink
          v-for="item in navigation"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          :aria-label="item.label"
          :title="item.label"
        >
          <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
        </RouterLink>
      </nav>
      <span class="rail-version">2.1</span>
    </aside>

    <section class="app-main">
      <header class="topbar">
        <div class="topbar-brand">
          <span class="topbar-kicker">九子棋 AI / WORKSPACE</span>
          <strong>{{ activeTitle }}</strong>
        </div>
        <div class="topbar-meta">
          <span class="build-label">2.1 · 独立数据空间</span>
        </div>
      </header>

      <main class="main-content">
        <section v-if="appError" class="app-error" role="alert">
          <h2>页面暂时无法正常显示</h2>
          <p>{{ appError }}</p>
          <button type="button" @click="reloadPage">重新加载</button>
        </section>
        <RouterView v-else />
      </main>
    </section>
    <PwaUpdatePrompt />
  </div>
</template>
