<script setup lang="ts">
import { computed, onBeforeUnmount, onErrorCaptured, onMounted, provide, ref, watch } from 'vue';
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router';
import PwaUpdatePrompt from '../pwa/PwaUpdatePrompt.vue';
import FeedbackHost from './FeedbackHost.vue';
import { showToast } from '../services/feedback';
import { AudioService } from '../services/audio';
import { restoreUiPreferences } from '../services/uiPreferences';
import { LocalPreferencesRepository } from '../storage/preferences';
import { useStorageDatabase } from '../storage/injection';
import { SettingsRepository } from '../storage/repositories';


const uiPreferencesReady = restoreUiPreferences(
  new LocalPreferencesRepository(),
  new SettingsRepository(useStorageDatabase()),
);
provide('uiPreferencesReady', uiPreferencesReady);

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

interface ButtonDecorationRule {
  pattern: RegExp;
  icon: string;
  title: string;
}
const buttonDecorationRules: ButtonDecorationRule[] = [
  { pattern: /返回分析|返回主页|返回/, icon: '‹', title: '返回上一级页面' },
  { pattern: /新局|重新开始|重开/, icon: '⟳', title: '结束当前未保存局面并开始新局' },
  { pattern: /引擎执红/, icon: '●', title: '设置大师引擎执红棋' },
  { pattern: /引擎执黑/, icon: '●', title: '设置大师引擎执黑棋' },
  { pattern: /分析模式/, icon: '⌕', title: '显示或隐藏棋盘分析箭头' },
  { pattern: /翻转/, icon: '⇅', title: '翻转棋盘方向' },
  { pattern: /导入|载入/, icon: '⇩', title: '导入并载入局面或数据' },
  { pattern: /分享|复制/, icon: '↗', title: '复制当前局面或内容' },
  { pattern: /摆局|摆棋/, icon: '♟', title: '打开摆局编辑器' },
  { pattern: /布局|恢复默认/, icon: '▦', title: '设置工作区布局' },
  { pattern: /设置主题|主题/, icon: '◐', title: '选择界面主题' },
  { pattern: /棋谱|回放|上一步|下一步|首步|末步|开局|终局/, icon: '▤', title: '查看或定位棋谱' },
  { pattern: /对弈|下棋|再来一局/, icon: '⚖', title: '开始或设置对弈' },
  { pattern: /题库|挑战|练习/, icon: '♜', title: '进入残局题库或练习' },
  { pattern: /研究|分支/, icon: '⌕', title: '管理研究分支和存档' },
  { pattern: /引擎|立即出着|换着|重试引擎/, icon: '⚙', title: '执行或设置引擎分析' },
  { pattern: /提示/, icon: '✦', title: '获取当前局面的走棋提示' },
  { pattern: /悔棋|撤销/, icon: '↶', title: '撤销上一步棋' },
  { pattern: /认输/, icon: '⚑', title: '认输并结束当前对局' },
  { pattern: /求和|和棋/, icon: '🤝', title: '请求以和棋结束对局' },
  { pattern: /保存/, icon: '▣', title: '保存当前内容' },
  { pattern: /导出/, icon: '⇧', title: '导出当前内容' },
  { pattern: /恢复/, icon: '↺', title: '恢复已保存内容' },
  { pattern: /删除/, icon: '⌫', title: '删除此项目' },
  { pattern: /关闭|取消|退出/, icon: '×', title: '关闭或取消当前操作' },
  { pattern: /确定|完成|载入 FEN|保存名称/, icon: '✓', title: '确认当前操作' },
  { pattern: /音效|音乐|试听/, icon: '♫', title: '设置或试听音频' },
  { pattern: /待完善|更多功能|选项|菜单/, icon: '☰', title: '打开更多功能菜单' },
  { pattern: /设置/, icon: '⚙', title: '打开设置' },
];

function decorateInteractiveElement(element: globalThis.Element): void {
  const target = element as globalThis.HTMLElement;
  if (target.dataset.iconManaged !== 'true' && target.hasAttribute('data-icon')) return;
  const visibleLabel = (target.textContent ?? '').replace(/\s+/g, ' ').trim();
  const accessibleLabel = (target.getAttribute('aria-label') ?? '').trim();
  const label = visibleLabel || accessibleLabel;
  if (target.dataset.iconLabel === label) return;

  const rule = buttonDecorationRules.find((item) => item.pattern.test(label));
  target.dataset.icon = rule?.icon ?? '•';
  target.dataset.iconManaged = 'true';
  target.dataset.iconLabel = label;

  const nextTitle = rule?.title ?? (label ? '点击执行：' + label : '操作按钮');
  const previousAutoTitle = target.dataset.iconTitle;
  if (!target.hasAttribute('title') || (previousAutoTitle && target.title === previousAutoTitle)) {
    target.title = nextTitle;
    target.dataset.iconTitle = nextTitle;
  }

  if (!accessibleLabel && !visibleLabel) {
    target.setAttribute('aria-label', nextTitle);
  }
}

function decorateInteractiveElements(root: globalThis.Document | globalThis.Element | globalThis.DocumentFragment = globalThis.document): void {
  if (root instanceof globalThis.Element && root.matches('button, a.nav-link, a.rail-more-link')) {
    decorateInteractiveElement(root);
  }
  root.querySelectorAll('button, a.nav-link, a.rail-more-link').forEach(decorateInteractiveElement);
}

let buttonDecorationObserver: globalThis.MutationObserver | null = null;
function observeInteractiveElements(): void {
  decorateInteractiveElements();
  buttonDecorationObserver = new globalThis.MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'characterData' && record.target.parentElement) {
        decorateInteractiveElements(record.target.parentElement);
      }
      record.addedNodes.forEach((node) => {
        if (node instanceof globalThis.Element) decorateInteractiveElements(node);
        else if (node instanceof globalThis.DocumentFragment) decorateInteractiveElements(node);
      });
    }
  });
  buttonDecorationObserver.observe(globalThis.document.body, {
    childList: true,
    characterData: true,
    subtree: true,
  });
}
const recentButtonClicks = new WeakMap<globalThis.HTMLButtonElement, number>();
function handleGlobalClickGuard(event: globalThis.MouseEvent): void {
  if (!(event.target instanceof globalThis.Element)) return;
  const button = event.target.closest('button');
  if (!(button instanceof globalThis.HTMLButtonElement) || button.disabled) return;
  const now = globalThis.performance.now();
  const previous = recentButtonClicks.get(button);
  if (previous !== undefined && now - previous < 160) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return;
  }
  recentButtonClicks.set(button, now);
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
function unlockAudioOnce(): void {
  AudioService.unlock();
  globalThis.document.removeEventListener('pointerdown', unlockAudioOnce, true);
  globalThis.document.removeEventListener('click', unlockAudioOnce, true);
  globalThis.document.removeEventListener('keydown', unlockAudioOnce, true);
}
onMounted(() => {
  globalThis.document.addEventListener('click', handleGlobalClickGuard, true);
  globalThis.document.addEventListener('pointerdown', unlockAudioOnce, true);
  globalThis.document.addEventListener('click', unlockAudioOnce, true);
  globalThis.document.addEventListener('keydown', unlockAudioOnce, true);
  globalThis.document.addEventListener('pointerdown', handleGlobalPointerDown);
  globalThis.document.addEventListener('keydown', handleGlobalKeydown);
  observeInteractiveElements();
});
onBeforeUnmount(() => {
  globalThis.document.removeEventListener('pointerdown', unlockAudioOnce, true);
  globalThis.document.removeEventListener('click', unlockAudioOnce, true);
  globalThis.document.removeEventListener('keydown', unlockAudioOnce, true);
  globalThis.document.removeEventListener('pointerdown', handleGlobalPointerDown);
  globalThis.document.removeEventListener('keydown', handleGlobalKeydown);
  buttonDecorationObserver?.disconnect();
  buttonDecorationObserver = null;
});

const primaryNavigation = [
  { label: '分析', to: '/analysis', icon: '◉' },
  { label: '对弈', to: '/play', icon: '♟' },
  { label: '题库', to: '/puzzles', icon: '▤' },
] as const;
const moreNavigation = [
  { label: '悔棋', action: 'undo', icon: '↶' },
  { label: '提示', action: 'hint', icon: '✦' },
  { label: '棋谱库', action: 'route:/puzzles', icon: '♜' },
  { label: '摆棋', action: 'route:/editor', icon: '♟' },
  { label: '研究存档', action: 'route:/research/demo?panel=archives', icon: '▣' },
  { label: '保存研究分支', action: 'save-branch', icon: '⑂' },
  { label: '研究分支管理', action: 'route:/research/demo?panel=branches', icon: '☷' },
  { label: '分享局面', action: 'share', icon: '↗' },
  { label: '导入局面', action: 'import', icon: '⇩' },
  { label: '翻转棋盘', action: 'flip', icon: '⇅' },
  { label: '限时对局', action: 'route:/settings?section=game', icon: '◷' },
  { label: '认输', action: 'route:/play?intent=resign', icon: '⚑' },
  { label: '求和', action: 'route:/play?intent=draw', icon: '🤝' },
  { label: '回放', action: 'route:/replay/demo', icon: '▶' },
  { label: '导出文本棋谱', action: 'export', icon: '⇧' },
  { label: '收藏本局', action: 'favorite', icon: '☆' },
  { label: '收藏夹', action: 'route:/replay/demo?filter=favorites', icon: '★' },
  { label: '成就', action: 'route:/settings?section=achievements', icon: '🏆' },
] as const;

function runMoreAction(action: string): void {
  closeMoreMenu();
  if (action.startsWith('route:')) {
    void router.push(action.slice(6));
    return;
  }
  globalThis.document.dispatchEvent(new globalThis.CustomEvent('jiuziqi:more-action', { detail: action }));
}

const route = useRoute();
const router = useRouter();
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
function handleMoreActionFallback(event: Event): void {
  if (route.path === '/analysis' || route.path === '/play') return;
  const action = (event as globalThis.CustomEvent<string>).detail;
  if (typeof action !== 'string') return;
  const labels: Record<string, string> = {
    undo: '悔棋',
    hint: '提示',
    share: '分享局面',
    import: '导入局面',
    flip: '翻转棋盘',
    'save-branch': '保存研究分支',
    export: '导出文本棋谱',
    favorite: '收藏本局',
  };
  showToast((labels[action] ?? '此功能') + '请在分析主页或对弈界面使用。');
}
onMounted(() => {
  globalThis.document.addEventListener('jiuziqi:more-action', handleMoreActionFallback);
});
onBeforeUnmount(() => {
  globalThis.document.removeEventListener('jiuziqi:more-action', handleMoreActionFallback);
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
            <button
              v-for="item in moreNavigation"
              :key="item.action"
              type="button"
              role="menuitem"
              class="rail-more-link"
              @click="runMoreAction(item.action)"
            >
              <span aria-hidden="true">{{ item.icon }}</span>
              <span>{{ item.label }}</span>
            </button>
          </div>
        </div>

        <RouterLink class="nav-link settings-link" to="/settings" aria-label="设置">
          <span class="nav-icon" aria-hidden="true">⚙</span>
          <span class="nav-label">设置</span>
        </RouterLink>
      </nav>
      <span class="rail-version">2.2.0</span>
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
