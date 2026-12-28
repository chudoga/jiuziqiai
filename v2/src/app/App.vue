<script setup lang="ts">
import { computed, onBeforeUnmount, onErrorCaptured, onMounted, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute } from 'vue-router';
import PwaUpdatePrompt from '../pwa/PwaUpdatePrompt.vue';
import FeedbackHost from './FeedbackHost.vue';

const appError = ref('');
const moreOpen = ref(false);
const moreGroup = ref<ReturnType<typeof globalThis.document.createElement> | null>(null);
const moreToggle = ref<ReturnType<typeof globalThis.document.createElement> | null>(null);
onErrorCaptured((error) => {
  appError.value = error instanceof Error ? error.message : '页面发生未知错误。';
  return false;
});
function reloadPage(): void {
  globalThis.location.reload();
}
function closeMoreMenu(restoreFocus = false): void {
  if (!moreOpen.value) return;
  moreOpen.value = false;
  if (restoreFocus) moreToggle.value?.focus();
}
function handleGlobalPointerDown(event: PointerEvent): void {
  if (!moreOpen.value) return;
  if (moreGroup.value && !event.composedPath().includes(moreGroup.value)) closeMoreMenu();
}
function handleGlobalKeydown(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !moreOpen.value) return;
  event.preventDefault();
  closeMoreMenu(true);
}
onMounted(() => {
  globalThis.document.addEventListener('pointerdown', handleGlobalPointerDown);
  globalThis.document.addEventListener('keydown', handleGlobalKeydown);
});
onBeforeUnmount(() => {
  globalThis.document.removeEventListener('pointerdown', handleGlobalPointerDown);
  globalThis.document.removeEventListener('keydown', handleGlobalKeydown);
});

const primaryNavigation = [
  { label: '分析', to: '/analysis', icon: '◉' },
  { label: '对弈', to: '/play', icon: '♟' },
  { label: '题库', to: '/puzzles', icon: '▤' },
] as const;
const moreNavigation = [
  { label: '摆局', to: '/editor', icon: '⌘' },
  { label: '棋谱', to: '/replay/demo', icon: '☷' },
  { label: '研究', to: '/research/demo', icon: '⌕' },
] as const;

const route = useRoute();
const isMoreActive = computed(() =>
  route.path.startsWith('/editor') ||
  route.path.startsWith('/replay') ||
  route.path.startsWith('/research'),
);
const activeTitle = computed(() => {
  if (route.path.startsWith('/replay')) return '棋谱';
  if (route.path.startsWith('/research')) return '研究';
  if (route.path.startsWith('/editor')) return '摆局';
  if (route.path.startsWith('/settings')) return '设置';
  return primaryNavigation.find((item) => item.to === route.path)?.label ?? '分析';
});
watch(() => route.fullPath, () => {
  closeMoreMenu();
});
</script>

<template>
  <div class="app-shell">
    <aside class="side-rail" aria-label="主导航">
      <RouterLink class="rail-brand" to="/analysis" aria-label="九子棋 AI 首页">九</RouterLink>
      <nav class="rail-nav">
        <RouterLink
          v-for="item in primaryNavigation"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          :aria-label="item.label"
        >
          <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
        </RouterLink>

        <div ref="moreGroup" class="rail-more-group">
          <button
            type="button"
            ref="moreToggle"
            class="nav-link more-toggle"
            :class="{ 'more-active': isMoreActive }"
            :aria-expanded="moreOpen"
            aria-controls="rail-more-menu"
            aria-haspopup="menu"
            @click="moreOpen = !moreOpen"
          >
            <span class="nav-icon" aria-hidden="true">⋯</span>
            <span class="nav-label">待完善</span>
          </button>
          <div v-if="moreOpen" id="rail-more-menu" class="rail-more-menu" role="menu" aria-label="更多功能">
            <RouterLink
              v-for="item in moreNavigation"
              :key="item.to"
              :to="item.to"
              role="menuitem"
              class="rail-more-link"
            >
              <span aria-hidden="true">{{ item.icon }}</span>
              <span>{{ item.label }}</span>
            </RouterLink>
          </div>
        </div>

        <RouterLink class="nav-link settings-link" to="/settings" aria-label="设置">
          <span class="nav-icon" aria-hidden="true">⚙</span>
          <span class="nav-label">设置</span>
        </RouterLink>
      </nav>
      <span class="rail-version">2.x</span>
    </aside>

    <section class="app-main">
      <header class="topbar">
        <div class="topbar-brand">
          <span class="topbar-kicker">九子棋 AI</span>
          <strong>{{ activeTitle }}</strong>
        </div>
        <div class="topbar-meta">
          <span class="build-label">棋局工作区</span>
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
    <FeedbackHost />
  </div>
</template>
