<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { Game } from '../../domain/game';
import { useResearchStore } from '../../stores/researchStore';
import { useStorageDatabase } from '../../storage/injection';
import { ResearchRepository } from '../../storage/repositories';
import type {
  ResearchArchivePayload,
  ResearchBranchRecord,
  ResearchWorkspaceRecord,
} from '../../storage/types';
import { useUiPreferences } from '../../services/uiPreferences';
import { confirmDialog, requestTextDialog, showToast } from '../../services/feedback';
import { shouldIgnoreWorkspaceShortcut } from '../../services/keyboardShortcuts';

const route = useRoute();
const router = useRouter();
const { game, snapshot, selectedPoint, legalMoves, legalRemovals, threatPoints, handlePointClick } =
  useGameBoardInteraction('research');
const research = useResearchStore();
const repository = new ResearchRepository(useStorageDatabase());

const researchId = ref(String(route.params.id || 'research-default'));
const workspaceName = ref('九子棋研究');
const workspaceCreatedAt = ref(0);
const workspaceList = ref<ResearchWorkspaceRecord[]>([]);
const selectedWorkspaceId = ref(researchId.value);
const branchName = ref('新分支');
const branches = ref<ResearchBranchRecord[]>([]);
const mainlineSerialized = ref('');
const anchorSerialized = ref<string | null>(null);
const anchorIndex = ref(0);
const activeBranchId = ref<string | null>(null);
const mode = ref<'browse' | 'edit'>('browse');
const message = ref('研究工作区已就绪。');
const loading = ref(true);
const importInput = ref<HTMLInputElement | null>(null);
const archiveHeading = ref<globalThis.HTMLElement | null>(null);
const branchHeading = ref<globalThis.HTMLElement | null>(null);
const { preferences } = useUiPreferences();

const activeBranch = computed(() => branches.value.find((branch) => branch.id === activeBranchId.value) ?? null);
const currentRecords = computed(() => {
  void game.revision;
  void snapshot.value;
  return Game.deserialize(game.serialize()).records;
});
const currentMoveCount = computed(() => currentRecords.value.length);
const mainlineMoveCount = computed(() =>
  mainlineSerialized.value ? Game.deserialize(mainlineSerialized.value).records.length : 0,
);
const canExitBranch = computed(() => mode.value === 'edit' && anchorSerialized.value !== null);
const modeLabel = computed(() => mode.value === 'edit' ? '分支试走中' : activeBranch.value ? '分支浏览' : '主线');

function syncStoreBranches(): void {
  research.open(researchId.value, workspaceName.value);
  const known = new Set<string>();
  for (const branch of branches.value) {
    const parentId = branch.parentId && known.has(branch.parentId) ? branch.parentId : null;
    research.createBranch(branch.id, branch.name, parentId);
    known.add(branch.id);
  }
  if (activeBranchId.value && known.has(activeBranchId.value)) {
    research.selectBranch(activeBranchId.value);
  } else {
    research.clearActiveBranch();
  }
  research.setMode(mode.value);
}

async function refreshBranches(): Promise<void> {
  branches.value = await repository.listBranches(researchId.value);
  if (activeBranchId.value && !branches.value.some((branch) => branch.id === activeBranchId.value)) {
    activeBranchId.value = null;
  }
  syncStoreBranches();
}

async function refreshWorkspaces(): Promise<void> {
  workspaceList.value = await repository.listWorkspaces();
  selectedWorkspaceId.value = researchId.value;
}

async function saveWorkspace(showMessage = true, refreshList = true): Promise<void> {
  if (!mainlineSerialized.value) mainlineSerialized.value = game.serialize();
  const now = Date.now();
  const record: ResearchWorkspaceRecord = {
    id: researchId.value,
    name: workspaceName.value.trim() || '未命名研究',
    mainlineSerialized: mainlineSerialized.value,
    activeSerialized: game.serialize(),
    anchorSerialized: anchorSerialized.value,
    anchorIndex: anchorIndex.value,
    activeBranchId: activeBranchId.value,
    mode: mode.value,
    createdAt: workspaceCreatedAt.value || now,
    updatedAt: now,
  };
  await repository.saveWorkspace(record);
  workspaceCreatedAt.value = record.createdAt;
  workspaceName.value = record.name;
  research.title = record.name;
  research.markSaved();
  if (refreshList) await refreshWorkspaces();
  if (showMessage) message.value = '研究存档已保存。';
}

async function loadWorkspaceById(id: string): Promise<void> {
  const record = await repository.loadWorkspace(id);
  if (!record) throw new Error('找不到该研究存档。');
  researchId.value = record.id;
  selectedWorkspaceId.value = record.id;
  if (String(route.params.id ?? '') !== record.id) await router.replace('/research/' + record.id);
  workspaceName.value = record.name;
  workspaceCreatedAt.value = record.createdAt;
  mainlineSerialized.value = record.mainlineSerialized;
  anchorSerialized.value = record.anchorSerialized;
  anchorIndex.value = record.anchorIndex;
  activeBranchId.value = record.activeBranchId;
  mode.value = record.mode;
  game.loadSerialized(record.activeSerialized);
  await refreshBranches();
  research.setMode(mode.value);
  message.value = '已载入研究存档：' + record.name;
}

async function createWorkspace(): Promise<void> {
  workspaceCreatedAt.value = Date.now();
  mainlineSerialized.value = game.serialize();
  anchorSerialized.value = null;
  anchorIndex.value = 0;
  activeBranchId.value = null;
  mode.value = 'browse';
  research.open(researchId.value, workspaceName.value);
  await refreshBranches();
  await saveWorkspace(false);
}

async function startBranch(): Promise<void> {
  if (mode.value === 'edit') return;
  anchorSerialized.value = game.serialize();
  anchorIndex.value = Game.deserialize(anchorSerialized.value).records.length;
  mode.value = 'edit';
  research.setMode('edit');
  message.value = '已进入分支试走。当前局面作为分支锚点，退出时可恢复。';
  await saveWorkspace(false);
}

async function exitBranch(): Promise<void> {
  if (!anchorSerialized.value) return;
  game.loadSerialized(anchorSerialized.value);
  anchorSerialized.value = null;
  mode.value = 'browse';
  research.setMode('browse');
  await saveWorkspace(false);
  message.value = '已退出分支，恢复到试走前的锚点局面。';
}

async function returnToLatest(): Promise<void> {
  if (!mainlineSerialized.value) return;
  game.loadSerialized(mainlineSerialized.value);
  anchorSerialized.value = null;
  anchorIndex.value = 0;
  activeBranchId.value = null;
  mode.value = 'browse';
  research.clearActiveBranch();
  research.setMode('browse');
  await saveWorkspace(false);
  message.value = '已返回主线最新局面。';
}

async function promoteToMainline(): Promise<void> {
  if (mode.value !== 'edit') return;
  mainlineSerialized.value = game.serialize();
  anchorSerialized.value = null;
  anchorIndex.value = 0;
  activeBranchId.value = null;
  mode.value = 'browse';
  research.clearActiveBranch();
  research.setMode('browse');
  await saveWorkspace(false);
  message.value = '当前局面已设为主线最新局面。';
}

function formatRecord(record: (typeof currentRecords.value)[number], index: number): string {
  const player = record.player === 1 ? '红' : '黑';
  const move = record.from === null ? '落子 ' + (record.to + 1) : (record.from + 1) + ' → ' + (record.to + 1);
  const removal = record.remove === null ? '' : '，吃 ' + (record.remove + 1);
  return (index + 1) + '. ' + player + ' ' + move + removal;
}

async function saveBranch(): Promise<void> {
  const now = Date.now();
  const id = 'branch-' + now.toString(36);
  const record: ResearchBranchRecord = {
    id,
    researchId: researchId.value,
    name: branchName.value.trim() || '未命名分支',
    parentId: activeBranchId.value,
    serialized: game.serialize(),
    createdAt: now,
    updatedAt: now,
  };
  try {
    await repository.saveBranch(record);
    activeBranchId.value = id;
    anchorSerialized.value = null;
    mode.value = 'browse';
    await refreshBranches();
    research.selectBranch(id);
    await saveWorkspace(false);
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
    activeBranchId.value = id;
    anchorSerialized.value = null;
    mode.value = 'browse';
    await refreshBranches();
    research.selectBranch(id);
    await saveWorkspace(false);
    message.value = '已载入分支：' + branch.name;
  } catch (error) {
    message.value = error instanceof Error ? error.message : '分支数据损坏，无法载入。';
  }
}

async function renameBranch(id: string): Promise<void> {
  const branch = branches.value.find((item) => item.id === id);
  if (!branch) return;
  const nextName = await requestTextDialog(
    '重命名研究分支',
    '请输入新的分支名称。',
    { initialValue: branch.name, placeholder: '分支名称' },
    '保存名称',
  );
  if (nextName === null || !nextName.trim()) return;
  const updated = { ...branch, name: nextName.trim().slice(0, 60), updatedAt: Date.now() };
  try {
    await repository.saveBranch(updated);
    research.renameBranch(id, updated.name);
    await refreshBranches();
    await saveWorkspace(false);
    message.value = '分支名称已更新。';
  } catch (error) {
    message.value = error instanceof Error ? error.message : '重命名分支失败。';
  }
}

async function deleteBranch(id: string): Promise<void> {
  try {
    await repository.deleteBranch(id);
    if (activeBranchId.value === id) {
      activeBranchId.value = null;
      anchorSerialized.value = null;
      mode.value = 'browse';
      game.loadSerialized(mainlineSerialized.value);
    }
    await refreshBranches();
    await saveWorkspace(false);
    message.value = '分支已删除。';
  } catch (error) {
    message.value = error instanceof Error ? error.message : '删除分支失败。';
  }
}

async function renameWorkspace(): Promise<void> {
  try {
    const record = await repository.renameWorkspace(researchId.value, workspaceName.value);
    workspaceName.value = record.name;
    await refreshWorkspaces();
    message.value = '研究存档名称已更新。';
  } catch (error) {
    message.value = error instanceof Error ? error.message : '重命名研究存档失败。';
  }
}

async function deleteWorkspace(): Promise<void> {
  const confirmed = await confirmDialog(
    '删除研究存档',
    '删除当前研究存档及其全部分支？此操作不可撤销。',
    '删除存档',
  );
  if (!confirmed) return;
  try {
    await repository.deleteWorkspace(researchId.value);
    researchId.value = 'research-' + Date.now().toString(36);
    await router.replace('/research/' + researchId.value);
    workspaceName.value = '未命名研究';
    await createWorkspace();
    await refreshWorkspaces();
    message.value = '研究存档已删除，并创建了新的空研究工作区。';
    showToast('研究存档已删除。');
  } catch (error) {
    message.value = error instanceof Error ? error.message : '删除研究存档失败。';
  }
}

async function exportArchive(): Promise<void> {
  try {
    await saveWorkspace(false);
    const archive = await repository.exportArchive(researchId.value);
    const blob = new globalThis.Blob([JSON.stringify(archive, null, 2)], { type: 'application/json' });
    const url = globalThis.URL.createObjectURL(blob);
    const link = globalThis.document.createElement('a');
    link.href = url;
    link.download = researchId.value + '.jiuziqi-research.json';
    link.click();
    globalThis.setTimeout(() => globalThis.URL.revokeObjectURL(url), 1000);
    message.value = '完整研究存档已导出。';
  } catch (error) {
    message.value = error instanceof Error ? error.message : '导出研究存档失败。';
  }
}

async function importArchive(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text()) as ResearchArchivePayload;
    const record = await repository.importArchive(parsed);
    await loadWorkspaceById(record.id);
    await refreshWorkspaces();
    message.value = '研究存档及全部分支已导入。';
  } catch (error) {
    message.value = error instanceof Error ? error.message : '研究存档无效，未载入。';
  } finally {
    input.value = '';
  }
}

async function onWorkspaceChange(event: Event): Promise<void> {
  const id = (event.target as HTMLSelectElement).value;
  if (!id || id === researchId.value) return;
  try {
    await loadWorkspaceById(id);
  } catch (error) {
    message.value = error instanceof Error ? error.message : '研究存档载入失败。';
  }
}

watch(() => game.revision, () => {
  if (!loading.value && mainlineSerialized.value) {
    void saveWorkspace(false, false);
  }
});


function handleResearchShortcut(event: globalThis.KeyboardEvent): void {
  if (event.key !== 'Escape' || shouldIgnoreWorkspaceShortcut(event) || !canExitBranch.value) return;
  event.preventDefault();
  void exitBranch();
}

onMounted(async () => {
  globalThis.document.addEventListener('keydown', handleResearchShortcut);
  try {
    await refreshWorkspaces();
    const existing = await repository.loadWorkspace(researchId.value);
    if (existing) await loadWorkspaceById(existing.id);
    else await createWorkspace();

    const requestedFen = route.query.fen;
    if (typeof requestedFen === 'string' && requestedFen.trim()) {
      game.loadFEN(requestedFen.trim());
    }
    if (route.query.action === 'save-branch') {
      await saveBranch();
      const query = { ...route.query, action: undefined, fen: undefined };
      await router.replace({ query });
    }

    await refreshWorkspaces();
    await nextTick();
    if (route.query.panel === 'archives') archiveHeading.value?.scrollIntoView({ block: 'start' });
    if (route.query.panel === 'branches') branchHeading.value?.scrollIntoView({ block: 'start' });
  } catch (error) {
    message.value = error instanceof Error ? error.message : '无法初始化研究工作区。';
  } finally {
    loading.value = false;
  }
});
onBeforeUnmount(() => {
  globalThis.document.removeEventListener('keydown', handleResearchShortcut);
});
</script>

<template>
  <section class="workspace-page feature-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">WORKSPACE / RESEARCH</p>
        <h1>研究工作区</h1>
        <p class="muted">主线、分支和研究存档彼此独立；试走分支可退出恢复，也可保存并再次载入。</p>
      </div>
      <span class="state-chip">{{ modeLabel }} · {{ branches.length }} 个分支</span>
    </div>

    <div class="research-layout research-workspace-layout">
      <section class="feature-card research-board-panel">
        <div class="card-heading">
          <h2>{{ activeBranch ? activeBranch.name : '主线局面' }}</h2>
          <span>{{ currentMoveCount }} 手 · 主线 {{ mainlineMoveCount }} 手</span>
        </div>
        <BoardCanvas
          :snapshot="snapshot"
          :selected-point="selectedPoint"
          :legal-moves="legalMoves"
          :legal-removals="legalRemovals"
          :threat-points="preferences.threatWarning ? threatPoints : []"
          :show-coordinates="preferences.coordinates"
          :piece-patterns="preferences.piecePatterns"
          :disabled="mode !== 'edit'"
          @point-click="handlePointClick"
        />
        <p class="challenge-message" role="status">{{ message }}</p>
        <div class="card-actions research-board-actions">
          <button type="button" :disabled="mode === 'edit'" @click="startBranch">开始分支试走</button>
          <button type="button" :disabled="!canExitBranch" @click="exitBranch">退出分支</button>
          <button type="button" @click="returnToLatest">返回最新局面</button>
          <button type="button" class="primary" :disabled="mode !== 'edit'" @click="saveBranch">保存研究分支</button>
          <button type="button" :disabled="mode !== 'edit'" @click="promoteToMainline">设为主线最新局面</button>
        </div>
        <p v-if="canExitBranch" class="muted">分支锚点：第 {{ anchorIndex }} 手。</p>
        <section class="research-move-history">
          <h3>当前着法记录</h3>
          <ol>
            <li v-for="(record, index) in currentRecords" :key="index">{{ formatRecord(record, index) }}</li>
          </ol>
          <p v-if="!currentRecords.length" class="muted">当前局面尚无着法记录。</p>
        </section>
      </section>

      <aside class="settings-card research-tools">
        <h2 ref="archiveHeading">研究存档</h2>
        <label>存档名称<input v-model="workspaceName" maxlength="60" /></label>
        <div class="card-actions">
          <button type="button" @click="saveWorkspace()">保存存档</button>
          <button type="button" @click="renameWorkspace">重命名</button>
        </div>
        <label>切换研究存档
          <select :value="selectedWorkspaceId" :disabled="loading" @change="onWorkspaceChange">
            <option v-for="item in workspaceList" :key="item.id" :value="item.id">{{ item.name }}</option>
          </select>
        </label>
        <div class="card-actions">
          <button type="button" @click="exportArchive">导出完整存档</button>
          <button type="button" @click="importInput?.click()">导入存档</button>
          <button type="button" class="danger" @click="deleteWorkspace">删除存档</button>
        </div>
        <input ref="importInput" class="visually-hidden" type="file" accept="application/json,.json" @change="importArchive" />

        <h2 ref="branchHeading">研究分支</h2>
        <label>分支名称<input v-model="branchName" maxlength="60" /></label>
        <button type="button" :disabled="mode !== 'edit'" @click="saveBranch">保存当前局面为分支</button>
        <p v-if="!branches.length" class="muted">暂无分支。进入分支试走后保存即可创建。</p>
        <ul class="branch-list">
          <li v-for="branch in branches" :key="branch.id" :class="{ 'is-active': activeBranchId === branch.id }">
            <span>{{ branch.name }}</span>
            <button type="button" @click="loadBranch(branch.id)">载入</button>
            <button type="button" @click="renameBranch(branch.id)">重命名</button>
            <button type="button" @click="deleteBranch(branch.id)">删除</button>
          </li>
        </ul>
      </aside>
    </div>
  </section>
</template>
