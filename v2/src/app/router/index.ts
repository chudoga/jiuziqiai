import { createRouter, createWebHashHistory } from 'vue-router';

export const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/analysis' },
    {
      path: '/analysis',
      name: 'analysis',
      component: () => import('../../features/analysis/AnalysisView.vue'),
    },
    {
      path: '/play',
      name: 'play',
      component: () => import('../../features/play/PlayView.vue'),
    },
    {
      path: '/puzzles',
      name: 'puzzles',
      component: () => import('../../features/puzzles/PuzzlesView.vue'),
    },
    {
      path: '/editor',
      name: 'editor',
      component: () => import('../../features/editor/EditorView.vue'),
    },
    {
      path: '/replay/:id',
      name: 'replay',
      component: () => import('../../features/replay/ReplayView.vue'),
    },
    {
      path: '/research/:id',
      name: 'research',
      component: () => import('../../features/research/ResearchView.vue'),
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('../../features/settings/SettingsView.vue'),
    },
  ],
});
