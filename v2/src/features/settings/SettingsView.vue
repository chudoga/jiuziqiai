<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { LocalPreferencesRepository } from '../../storage/preferences';
import { AudioService } from '../../services/audio';
import { BackupService } from '../../storage/backup';
import { useStorageDatabase } from '../../storage/injection';
import type { ArchiveRecord } from '../../storage/types';
import { chooseFromDialog, confirmDialog, showToast } from '../../services/feedback';

interface Preferences {
  theme: 'dark' | 'light' | 'green';
  sound: boolean;
  soundVolume: number;
  music: boolean;
  musicVolume: number;
  vibration: boolean;
  piecePatterns: boolean;
  coordinates: boolean;
  threatWarning: boolean;
  evaluationBar: boolean;
  flyAllowed: boolean;
  quietLimit: number;
  timeLimit: number;
}
const repository = new LocalPreferencesRepository();
const backupService = new BackupService(useStorageDatabase());
const preferences = reactive<Preferences>({
  theme: 'light', sound: true, soundVolume: 70, music: false, musicVolume: 35,
  vibration: false, piecePatterns: true, coordinates: false, threatWarning: true, evaluationBar: true, flyAllowed: true, quietLimit: 100, timeLimit: 0,
});
const archives = ref<ArchiveRecord[]>([]);
const backupMessage = ref('');
const importing = ref(false);
const fileInput = ref<HTMLInputElement | null>(null);

function applyTheme(): void {
  globalThis.document.documentElement.dataset.theme = preferences.theme;
}
async function refreshArchives(): Promise<void> {
  archives.value = await backupService.listArchives();
}
async function createBackup(): Promise<void> {
  try {
    const id = 'archive-' + Date.now().toString(36);
    await backupService.createArchive(id, '九子棋 AI 2.2 备份');
    await refreshArchives();
    backupMessage.value = '内部备份已创建。';
    showToast('内部备份已创建。');
  } catch (error) {
    backupMessage.value = error instanceof Error ? error.message : '创建备份失败。';
  }
}
async function restoreArchive(id: string): Promise<void> {
  const confirmed = await confirmDialog(
    '恢复备份',
    '恢复备份会覆盖当前 2.2 数据，是否继续？',
    '恢复备份',
  );
  if (!confirmed) return;
  try {
    await backupService.restoreArchive(id);
    await refreshArchives();
    backupMessage.value = '备份已恢复。';
    showToast('备份已恢复。');
  } catch (error) {
    backupMessage.value = error instanceof Error ? error.message : '恢复备份失败。';
  }
}
async function deleteArchive(id: string): Promise<void> {
  try {
    await backupService.deleteArchive(id);
    await refreshArchives();
    backupMessage.value = '备份已删除。';
  } catch (error) {
    backupMessage.value = error instanceof Error ? error.message : '删除备份失败。';
  }
}
async function exportBackup(): Promise<void> {
  try {
    const text = await backupService.exportText();
    const blob = new globalThis.Blob([text], { type: 'application/json' });
    const url = globalThis.URL.createObjectURL(blob);
    const anchor = globalThis.document.createElement('a');
    anchor.href = url;
    anchor.download = 'jiuziqi-2.2-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    anchor.click();
    globalThis.setTimeout(() => globalThis.URL.revokeObjectURL(url), 1000);
    backupMessage.value = '备份文件已导出。';
  } catch (error) {
    backupMessage.value = error instanceof Error ? error.message : '导出备份失败。';
  }
}
function chooseBackupFile(): void {
  fileInput.value?.click();
}
async function importBackup(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  if (file.size > 10_000_000) {
    backupMessage.value = '备份文件超过 10 MB 安全限制。';
    input.value = '';
    return;
  }
  const confirmed = await confirmDialog(
    '导入备份',
    '导入会覆盖当前 2.2 数据，是否继续？',
    '导入备份',
  );
  if (!confirmed) {
    input.value = '';
    return;
  }
  importing.value = true;
  try {
    await backupService.importText(await file.text());
    await refreshArchives();
    backupMessage.value = '备份文件已导入并恢复。';
    showToast('备份文件已导入并恢复。');
  } catch (error) {
    backupMessage.value = error instanceof Error ? error.message : '备份文件无效或恢复失败。';
  } finally {
    importing.value = false;
    input.value = '';
  }
}
onMounted(async () => {
  const saved = repository.get<Partial<Preferences>>('ui', {});
  Object.assign(preferences, saved);
  applyTheme();
  if (preferences.music) AudioService.setMusic(true, preferences.musicVolume);
  try { await refreshArchives(); } catch (error) {
    backupMessage.value = error instanceof Error ? error.message : '无法读取备份列表。';
  }
});
watch(preferences, (value) => {
  repository.set('ui', { ...value });
  applyTheme();
}, { deep: true });
watch(() => preferences.music, (enabled) => AudioService.setMusic(enabled, preferences.musicVolume));
watch(() => preferences.musicVolume, (volume) => {
  if (preferences.music) AudioService.setMusic(true, volume);
});

async function chooseTheme(): Promise<void> {
  const selected = await chooseFromDialog(
    '界面主题',
    '选择一种界面配色。',
    [
      { label: '浅色', value: 'light' },
      { label: '深色', value: 'dark' },
      { label: '青绿', value: 'green' },
    ],
  );
  if (selected === 'light' || selected === 'dark' || selected === 'green') {
    preferences.theme = selected;
    showToast('界面主题已切换。');
  }
}
const themeLabel = computed(() => ({
  light: '浅色',
  dark: '深色',
  green: '青绿',
}[preferences.theme]));

function previewSound(): void {
  AudioService.playEffect('place');
}
function previewMusic(): void {
  preferences.music = !preferences.music;
}
</script>

<template>
  <section class="workspace-page feature-page">
    <div class="page-heading"><div><p class="eyebrow">WORKSPACE / SETTINGS</p><h1>设置</h1>
      <p class="muted">偏好与棋局数据保存在独立的 2.2 数据空间中，不读取或覆盖 1.17 设置。</p></div></div>
    <div class="settings-card preferences-grid">
      <div class="theme-choice-setting">
        <span>界面主题</span>
        <button type="button" @click="chooseTheme">选择主题：{{ themeLabel }}</button>
      </div>
      <label class="toggle-setting"><input v-model="preferences.sound" type="checkbox" /> 对局音效</label>
      <label>音效音量 <span>{{ preferences.soundVolume }}%</span>
        <input v-model.number="preferences.soundVolume" type="range" min="0" max="100" />
      </label>
      <button type="button" @click="previewSound">试听音效</button>
      <label class="toggle-setting"><input v-model="preferences.music" type="checkbox" /> 背景音乐</label>
      <label>音乐音量 <span>{{ preferences.musicVolume }}%</span>
        <input v-model.number="preferences.musicVolume" type="range" min="0" max="100" />
      </label>
      <button type="button" @click="previewMusic">{{ preferences.music ? '停止背景音乐' : '试听背景音乐' }}</button>
      <label class="toggle-setting"><input v-model="preferences.vibration" type="checkbox" /> 震动反馈（设备支持时）</label>
      <label class="toggle-setting"><input v-model="preferences.piecePatterns" type="checkbox" /> 棋子图案（红三角、黑方块）</label>
      <label class="toggle-setting"><input v-model="preferences.coordinates" type="checkbox" /> 棋盘坐标</label>
      <label class="toggle-setting"><input v-model="preferences.threatWarning" type="checkbox" /> 成三威胁预警</label>
      <label class="toggle-setting"><input v-model="preferences.evaluationBar" type="checkbox" /> 顶部引擎评估条</label>
      <label class="toggle-setting"><input v-model="preferences.flyAllowed" type="checkbox" /> 剩余 3 子时允许飞子</label>
      <label>无吃子和棋限步
        <select v-model.number="preferences.quietLimit">
          <option :value="60">双方各 30 步</option>
          <option :value="100">双方各 50 步</option>
        </select>
      </label>
      <label>限时对局（超时判负）
        <select v-model.number="preferences.timeLimit">
          <option :value="0">不限时</option>
          <option :value="300">每方 5 分钟</option>
          <option :value="600">每方 10 分钟</option>
        </select>
      </label>
    </div>

    <section class="settings-card backup-panel">
      <div class="page-heading"><div><h2>数据备份与恢复</h2>
        <p class="muted">仅备份和恢复九子棋 AI 2.2 数据，不会读取或转换 1.17 旧存档。</p></div></div>
      <div class="card-actions">
        <button type="button" @click="createBackup">创建内部备份</button>
        <button type="button" @click="exportBackup">导出 JSON 备份</button>
        <button type="button" :disabled="importing" @click="chooseBackupFile">导入 JSON 备份</button>
        <input ref="fileInput" class="visually-hidden" type="file" accept="application/json,.json" @change="importBackup" />
      </div>
      <p role="status">{{ backupMessage }}</p>
      <ul class="branch-list">
        <li v-for="archive in archives" :key="archive.id">
          <span>{{ archive.name }} · {{ new Date(archive.createdAt).toLocaleString() }}</span>
          <button type="button" @click="restoreArchive(archive.id)">恢复</button>
          <button type="button" @click="deleteArchive(archive.id)">删除</button>
        </li>
      </ul>
      <p v-if="archives.length === 0" class="muted">暂无内部备份。</p>
    </section>
    <p class="muted">音效与背景音乐由 Web Audio 合成，无需下载音频文件。坐标、威胁预警、飞子和限步选项已应用到棋盘与新局配置。</p>
  </section>
</template>
