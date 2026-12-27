<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { useGameDomainStore } from '../../stores/gameStore';
import { useResearchStore } from '../../stores/researchStore';
import { useStorageDatabase } from '../../storage/injection';
import { ResearchRepository } from '../../storage/repositories';
import type { ResearchBranchRecord } from '../../storage/types';

const route = useRoute();
const game = useGameDomainStore('research');
const research = useResearchStore();
const repository = new ResearchRepository(useStorageDatabase());
const branchName = ref('新分支');
const branches = ref<ResearchBranchRecord[]>([]);
const message = ref('研究工作区已就绪。');
const researchId = String(route.params.id || 'research-default');

function syncStoreBranches(): void {
  research.open(researchId, '九子棋研究');
  const known = new Set<string>();
  for (const branch of branches.value) {
    const parentId = branch.parentId && known.has(branch.parentId) ? branch.parentId : null;
    research.createBranch(branch.id, branch.name, parentId);
    known.add(branch.id);
  }
}
async function refreshBranches(): Promise<void> {
  branches.value = await repository.listBranches(researchId);
  syncStoreBranches();
}
async function saveBranch(): Promise<void> {
  const now = Date.now();
  const id = 'branch-' + now.toString(36);
  const parentId = research.activeBranchId;
  const record: ResearchBranchRecord = {
    id, researchId, name: branchName.value.trim() || '未命名分支',
    parentId, serialized: game.serialize(), createdAt: now, updatedAt: now,
  };
  try {
    await repository.saveBranch(record);
    if (!research.researchId) research.open(researchId, '九子棋研究');
    research.createBranch(id, record.name, parentId);
    await refreshBranches();
    research.selectBranch(id);
    message.value = '研究分支已保存。';
  } catch (error) {
    message.value = error instanceof Error ? error.message : '保存分支失败。';
  }
}
async function loadBranch(id: string): Promise<void> {
  const branch = branches.value.find((item) => item.id === id);
  if (!branch) return;
  try {
    game.loadSerialized(branch.serialized);
    if (!research.branches.some((item) => item.id === id)) syncStoreBranches();
    research.selectBranch(id);
    message.value = '已载入分支：' + branch.name;
  } catch (error) {
    message.value = error instanceof Error ? error.message : '分支数据损坏，无法载入。';
  }
}
async function renameBranch(id: string): Promise<void> {
  const branch = branches.value.find((item) => item.id === id);
  if (!branch) return;
  const nextName = window.prompt('输入新的分支名称', branch.name);
  if (nextName === null || !nextName.trim()) return;
  const updated = { ...branch, name: nextName.trim().slice(0, 60), updatedAt: Date.now() };
  await repository.saveBranch(updated);
  research.renameBranch(id, updated.name);
  await refreshBranches();
  message.value = '分支名称已更新。';
}
async function deleteBranch(id: string): Promise<void> {
  await repository.deleteBranch(id);
  await refreshBranches();
  message.value = '分支已删除。';
}
onMounted(async () => {
  try { await refreshBranches(); } catch (error) {
    message.value = error instanceof Error ? error.message : '无法读取研究分支。';
  }
});
</script>

<template>
  <section class="workspace-page feature-page">
    <div class="page-heading"><div><p class="eyebrow">WORKSPACE / RESEARCH</p><h1>研究工作区</h1>
      <p class="muted">将当前局面保存为研究分支，可重新载入、重命名和删除。研究数据只写入 2.0 数据库。</p></div>
      <span class="state-chip">{{ branches.length }} 个分支</span>
    </div>
    <div class="research-layout">
      <aside class="settings-card">
        <label>分支名称<input v-model="branchName" maxlength="60" /></label>
        <button type="button" @click="saveBranch">保存当前局面为分支</button>
        <p role="status">{{ message }}</p>
      </aside>
      <section class="feature-card">
        <h2>分支列表</h2>
        <p v-if="!branches.length" class="muted">暂无分支，先保存当前局面。</p>
        <ul class="branch-list">
          <li v-for="branch in branches" :key="branch.id">
            <span>{{ branch.name }}</span>
            <button type="button" @click="loadBranch(branch.id)">载入</button>
            <button type="button" @click="renameBranch(branch.id)">重命名</button>
            <button type="button" @click="deleteBranch(branch.id)">删除</button>
          </li>
        </ul>
      </section>
    </div>
  </section>
</template>
