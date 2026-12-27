import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

export type WorkspacePage =
  | 'analysis'
  | 'play'
  | 'puzzles'
  | 'editor'
  | 'replay'
  | 'research'
  | 'settings';

export const useWorkspaceStore = defineStore('workspace', () => {
  const activePage = ref<WorkspacePage>('analysis');
  const leftRailCollapsed = ref(false);
  const boardFlipped = ref(false);
  const sidePanelVisible = ref(true);
  const activeDialog = ref<string | null>(null);
  const isAnalysisPage = computed(() => activePage.value === 'analysis');

  function setActivePage(page: WorkspacePage): void {
    activePage.value = page;
    activeDialog.value = null;
  }

  function toggleLeftRail(): void {
    leftRailCollapsed.value = !leftRailCollapsed.value;
  }

  function setLeftRailCollapsed(value: boolean): void {
    leftRailCollapsed.value = value;
  }

  function flipBoard(): void {
    boardFlipped.value = !boardFlipped.value;
  }

  function setSidePanelVisible(value: boolean): void {
    sidePanelVisible.value = value;
  }

  function openDialog(id: string): void {
    if (!id.trim()) throw new Error('Dialog id cannot be empty');
    activeDialog.value = id;
  }

  function closeDialog(): void {
    activeDialog.value = null;
  }

  return {
    activePage,
    leftRailCollapsed,
    boardFlipped,
    sidePanelVisible,
    activeDialog,
    isAnalysisPage,
    setActivePage,
    toggleLeftRail,
    setLeftRailCollapsed,
    flipBoard,
    setSidePanelVisible,
    openDialog,
    closeDialog,
  };
});
