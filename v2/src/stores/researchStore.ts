import { computed, ref } from 'vue';
import { defineStore } from 'pinia';

export interface ResearchBranch {
  id: string;
  name: string;
  parentId: string | null;
  createdAt: number;
  updatedAt: number;
}

export const useResearchStore = defineStore('research', () => {
  const researchId = ref<string | null>(null);
  const title = ref('未命名研究');
  const branches = ref<ResearchBranch[]>([]);
  const activeBranchId = ref<string | null>(null);
  const isDirty = ref(false);
  const mode = ref<'browse' | 'edit'>('browse');
  const activeBranch = computed(
    () => branches.value.find((branch) => branch.id === activeBranchId.value) ?? null,
  );

  function open(id: string, name = '未命名研究'): void {
    if (!id.trim()) throw new Error('Research id cannot be empty');
    researchId.value = id;
    title.value = name;
    branches.value = [];
    activeBranchId.value = null;
    isDirty.value = false;
    mode.value = 'browse';
  }

  function createBranch(id: string, name: string, parentId: string | null = activeBranchId.value): ResearchBranch {
    if (!researchId.value) throw new Error('No research workspace is open');
    if (!id.trim() || branches.value.some((branch) => branch.id === id)) {
      throw new Error('Branch id must be non-empty and unique');
    }
    if (parentId && !branches.value.some((branch) => branch.id === parentId)) {
      throw new Error('Parent branch does not exist');
    }
    const now = Date.now();
    const branch: ResearchBranch = { id, name, parentId, createdAt: now, updatedAt: now };
    branches.value.push(branch);
    activeBranchId.value = id;
    isDirty.value = true;
    return branch;
  }

  function clearActiveBranch(): void {
    activeBranchId.value = null;
  }

  function selectBranch(id: string): void {
    if (!branches.value.some((branch) => branch.id === id)) {
      throw new Error('Branch does not exist');
    }
    activeBranchId.value = id;
  }

  function renameBranch(id: string, name: string): void {
    const branch = branches.value.find((item) => item.id === id);
    if (!branch) throw new Error('Branch does not exist');
    branch.name = name;
    branch.updatedAt = Date.now();
    isDirty.value = true;
  }

  function setMode(value: 'browse' | 'edit'): void {
    mode.value = value;
  }

  function markSaved(): void {
    isDirty.value = false;
  }

  function close(): void {
    researchId.value = null;
    title.value = '未命名研究';
    branches.value = [];
    activeBranchId.value = null;
    isDirty.value = false;
    mode.value = 'browse';
  }

  return {
    researchId,
    title,
    branches,
    activeBranchId,
    activeBranch,
    isDirty,
    mode,
    open,
    createBranch,
    clearActiveBranch,
    selectBranch,
    renameBranch,
    setMode,
    markSaved,
    close,
  };
});
