<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { LocalPreferencesRepository, readLegacyUiPreferences } from '../../storage/preferences';
import { AudioService } from '../../services/audio';
import { BackupService } from '../../storage/backup';
import { useStorageDatabase } from '../../storage/injection';
import { MatchRepository, SettingsRepository } from '../../storage/repositories';
import type { MatchRecord } from '../../storage/types';
import { useRoute, useRouter } from 'vue-router';
import type { ArchiveRecord } from '../../storage/types';
import { chooseFromDialog, confirmDialog, showToast } from '../../services/feedback';
import { readLegacyUiPreferences } from '../../storage/preferences';

interface Preferences {
  theme: 'dark' | 'light' | 'green';
  sound: boolean;
  soundVolume: number;
  music: boolean;
  musicVolume: number;
  vibration: boolean;
  faceToFace: boolean;
  piecePatterns: boolean;
  coordinates: boolean;
  threatWarning: boolean;
  evaluationBar: boolean;
  flyAllowed: boolean;
  quietLimit: number;
  timeLimit: number;
}
const repository = new LocalPreferencesRepository();
const database = useStorageDatabase();
const backupService = new BackupService(database);
const matchRepository = new MatchRepository(database);
const settingsRepository = new SettingsRepository(database);
const route = useRoute();
const router = useRouter();
const matches = ref<MatchRecord[]>([]);
const solvedPuzzleCount = ref(0);
const replayCount = ref(0);
const statsMessage = ref('');
const preferences = reactive<Preferences>({
  theme: 'light', sound: true, soundVolume: 100, music: true, musicVolume: 35,
  vibration: true, faceToFace: false, piecePatterns: true, coordinates: true, threatWarning: false, evaluationBar: true, flyAllowed: true, quietLimit: 100, timeLimit: 0,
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

async function refreshMatchStats(): Promise<void> {
  try {
    matches.value = await matchRepository.list();
    const progress = await settingsRepository.get<unknown>('puzzle-progress', null);
    if (progress && typeof progress === 'object' && 'solved' in progress && Array.isArray(progress.solved)) {
      solvedPuzzleCount.value = progress.solved.filter((value): value is string => typeof value === 'string').length;
    } else {
      solvedPuzzleCount.value = 0;
    }
    try {
      const replayedRaw = globalThis.localStorage.getItem('jiuziqi.v2.replayed-game-ids');
      const replayed: unknown = replayedRaw ? JSON.parse(replayedRaw) : [];
      replayCount.value = Array.isArray(replayed)
        ? new Set(replayed.filter((value): value is string => typeof value === 'string')).size
        : 0;
    } catch {
      replayCount.value = 0;
    }
    statsMessage.value = '';
    await notifyNewAchievements();
  } catch (error) {
    statsMessage.value = error instanceof Error ? error.message : '读取对局统计失败。';
  }
}
const totalMatches = computed(() => matches.value.length);
const wins = computed(() => matches.value.filter((match) =>
  match.mode === 'ai' && match.result?.type === 'win' && match.result.winner === (match.humanColor === 'red' ? 1 : 2),
).length);
const losses = computed(() => matches.value.filter((match) =>
  match.mode === 'ai' && match.result?.type === 'win' && match.result.winner !== (match.humanColor === 'red' ? 1 : 2),
).length);
const localMatches = computed(() => matches.value.filter((match) => match.mode === 'local-two-player').length);
const localRedWins = computed(() => matches.value.filter((match) => match.mode === 'local-two-player' && match.result?.type === 'win' && match.result.winner === 1).length);
const localBlackWins = computed(() => matches.value.filter((match) => match.mode === 'local-two-player' && match.result?.type === 'win' && match.result.winner === 2).length);
const draws = computed(() => matches.value.filter((match) => match.result?.type === 'draw').length);
const aiMatches = computed(() => matches.value.filter((match) => match.mode === 'ai'));
const aiWins = computed(() => aiMatches.value.filter((match) =>
  match.result?.type === 'win' && match.result.winner === (match.humanColor === 'red' ? 1 : 2),
).length);
const aiWinRate = computed(() => aiMatches.value.length ? Math.round(aiWins.value / aiMatches.value.length * 100) : 0);
const achievements = computed(() => {
  const playerWins = matches.value.filter((match) =>
    match.result?.type === 'win' &&
    (match.mode !== 'ai' || match.result.winner === (match.humanColor === 'red' ? 1 : 2)),
  );
  return [
    { id: 'first-win', title: '首胜', description: '赢得一场人机对局', unlocked: matches.value.some((match) => match.mode === 'ai' && match.result?.type === 'win' && match.result.winner === (match.humanColor === 'red' ? 1 : 2)) },
    { id: 'master-challenge', title: '大师挑战', description: '大师难度下战胜引擎', unlocked: matches.value.some((match) => match.mode === 'ai' && match.difficulty === 'master' && match.result?.type === 'win' && match.result.winner === (match.humanColor === 'red' ? 1 : 2)) },
    { id: 'triple-mill', title: '三连大师', description: '单局至少吃掉对方 3 子', unlocked: matches.value.some((match) => match.moves.filter((move) => move.remove !== null).length >= 3) },
    { id: 'perfect-defense', title: '完美防守', description: '获胜且己方没有被吃子', unlocked: playerWins.some((match) => match.winnerPiecesLost === 0) },
    { id: 'comeback', title: '绝地反击', description: '己方仅剩 3 子时获胜', unlocked: playerWins.some((match) => match.winnerPiecesRemaining === 3) },
    { id: 'speed', title: '速战速决', description: '15 步以内获胜', unlocked: playerWins.some((match) => match.moves.length <= 15) },
    { id: 'puzzle-beginner', title: '解题新手', description: '解开 5 道题', unlocked: solvedPuzzleCount.value >= 5 },
    { id: 'puzzle-expert', title: '解题专家', description: '解开 30 道题', unlocked: solvedPuzzleCount.value >= 30 },
    { id: 'replay-expert', title: '复盘专家', description: '至少回放 5 份不同棋谱', unlocked: replayCount.value >= 5 },
  ];
});

async function notifyNewAchievements(): Promise<void> {
  try {
    const unlocked = achievements.value.filter((item) => item.unlocked);
    const stored = await settingsRepository.get<unknown>('unlocked-achievements', []);
    const seen = Array.isArray(stored)
      ? stored.filter((value): value is string => typeof value === 'string')
      : [];
    const newItems = unlocked.filter((item) => !seen.includes(item.id));
    if (newItems.length > 0) {
      showToast('解锁成就：' + newItems.map((item) => item.title).join('、'));
      await settingsRepository.set('unlocked-achievements', [...new Set([...seen, ...unlocked.map((item) => item.id)])]);
    }
  } catch {
    // Achievement notifications must never block statistics or settings.
  }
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
async function persistPreferences(value: Preferences): Promise<void> {
  try {
    await settingsRepository.set('ui-preferences', { ...value });
  } catch {
    // The local preference copy remains usable when IndexedDB is unavailable.
  }
}
onMounted(async () => {
  let saved: Partial<Preferences> | null = null;
  try {
    saved = repository.get<Partial<Preferences> | null>('ui', null);
  } catch {
    // Recover from the IndexedDB mirror below when localStorage is unavailable.
  }
  if (!saved) {
    try { saved = await settingsRepository.get<Partial<Preferences> | null>('ui-preferences', null); }
    catch { saved = null; }
  }
  if (!saved) saved = readLegacyUiPreferences(repository, preferences);
  if (saved && typeof saved === 'object') Object.assign(preferences, saved);
  try {
    repository.set('ui', { ...preferences });
    repository.set('schemaVersion', 2);
  } catch {
    // The IndexedDB mirror remains the durable preference copy.
  }
  applyTheme();
  void persistPreferences(preferences);
  if (preferences.music) AudioService.setMusic(true, preferences.musicVolume);
  void refreshMatchStats();
  try { await refreshArchives(); } catch (error) {
    backupMessage.value = error instanceof Error ? error.message : '无法读取备份列表。';
  }
});
watch(preferences, (value) => {
  try {
    repository.set('ui', { ...value });
  } catch {
    // Keep the IndexedDB mirror even when localStorage is blocked.
  }
  void persistPreferences(value);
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
      { label: '木纹', value: 'light' },
      { label: '深色', value: 'dark' },
      { label: '护眼绿', value: 'green' },
    ],
  );
  if (selected === 'light' || selected === 'dark' || selected === 'green') {
    preferences.theme = selected;
    showToast('界面主题已切换。');
  }
}
watch(() => route.query.section, (section) => {
  if (typeof section !== 'string') return;
  void nextTick(() => {
    globalThis.document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}, { immediate: true });

const tutorialOpen = ref(false);
const tutorialStep = ref(0);
const rulesOpen = ref(false);
const tutorialSteps = [
  { title: '落子', body: '双方各 9 枚棋子，红方先手，轮流把棋子放到棋盘空点上。可以点击棋盘点位完成落子。' },
  { title: '成三吃子', body: '三枚己方棋子沿直线相连即为“成三”，可以吃掉对方一枚棋子。对方处于成三中的棋子受保护；如果对方所有棋子都在成三中，则可以任选一枚。' },
  { title: '走子', body: '双方 18 枚棋子全部放置后，每次将一枚己方棋子沿棋盘连线移动到相邻空点。棋盘上的绿色圆点表示可走位置。' },
  { title: '飞子与专业分析', body: '只剩 3 枚棋子时，启用飞子规则的一方可以移动到任意空点。分析主页还提供实时 Multi-PV 候选着法、局势评估曲线与棋谱复盘。' },
] as const;
const ruleItems = [
  { title: '棋盘与棋子', body: '棋盘有 24 个交叉点，每方 9 枚棋子，红方先行，双方轮流行动。' },
  { title: '成三与吃子', body: '己方三枚棋子沿棋盘连线相连即成三，可吃掉对方一枚棋子。优先吃不在成三中的棋子；若对方所有棋子都在成三中，则可任选一枚。' },
  { title: '放置阶段', body: '双方轮流将手中棋子放到空点，直到双方各 9 枚棋子全部放置完毕。' },
  { title: '移动与飞行', body: '放置结束后，棋子沿棋盘连线移动到相邻空点；若一方只剩 3 枚棋子且启用飞子规则，该方可以飞到任意空点。' },
  { title: '胜负与和棋', body: '对方棋子少于 3 枚，或轮到对方行棋时没有合法着法，即判胜。重复局面或达到无吃子限步条件可判和。' },
  { title: '引擎分析', body: '引擎可计算 Top 3 候选着法、评估分数与变例步骤；分析模式独立控制棋盘上是否显示候选着法箭头。' },
  { title: '局势曲线', body: '分析主页自动生成局势曲线，每步走棋后更新；可在布局面板中显示或隐藏。' },
  { title: '摆局与局面格式', body: '摆局支持红黑交替摆放、棋盘擦除和棋盒擦除，双方待摆数量差最多为 1。FEN 支持新旧格式，导入前会校验局面。' },
] as const;
function openTutorial(): void {
  tutorialStep.value = 0;
  tutorialOpen.value = true;
}
function advanceTutorial(): void {
  if (tutorialStep.value >= tutorialSteps.length - 1) tutorialOpen.value = false;
  else tutorialStep.value += 1;
}

const themeLabel = computed(() => ({
  light: '木纹',
  dark: '深色',
  green: '护眼绿',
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
      <label class="toggle-setting"><input v-model="preferences.faceToFace" type="checkbox" /> 面对面模式（竖屏轮流提示）</label>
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
      <label id="game">限时对局（超时判负）
        <select v-model.number="preferences.timeLimit">
          <option :value="0">不限时</option>
          <option :value="300">每方 5 分钟</option>
          <option :value="600">每方 10 分钟</option>
        </select>
      </label>
    </div>

    <section id="help" class="settings-card">
      <div class="page-heading"><div><h2>帮助与规则</h2><p class="muted">快速了解九子棋的目标、阶段和操作方式。</p></div></div>
      <div class="card-actions">
        <button type="button" @click="openTutorial">新手教程</button>
        <button type="button" @click="rulesOpen = true">规则说明</button>
      </div>
    </section>

    <div v-if="tutorialOpen" class="help-overlay" role="dialog" aria-modal="true" aria-labelledby="tutorial-title">
      <section class="help-dialog">
        <p class="eyebrow">新手教程 · {{ tutorialStep + 1 }} / {{ tutorialSteps.length }}</p>
        <h2 id="tutorial-title">{{ tutorialSteps[tutorialStep]?.title }}</h2>
        <p>{{ tutorialSteps[tutorialStep]?.body }}</p>
        <div class="help-progress" aria-label="教程进度">
          <span v-for="(_, index) in tutorialSteps" :key="index" :class="{ active: index === tutorialStep }"></span>
        </div>
        <div class="card-actions">
          <button type="button" :disabled="tutorialStep === 0" @click="tutorialStep -= 1">上一步</button>
          <button type="button" @click="tutorialOpen = false">跳过</button>
          <button type="button" class="primary-button" @click="advanceTutorial">{{ tutorialStep === tutorialSteps.length - 1 ? '开始体验' : '下一步' }}</button>
        </div>
      </section>
    </div>

    <div v-if="rulesOpen" class="help-overlay" role="dialog" aria-modal="true" aria-labelledby="rules-title">
      <section class="help-dialog rules-dialog">
        <h2 id="rules-title">九子棋规则说明</h2>
        <ul class="branch-list">
          <li v-for="rule in ruleItems" :key="rule.title"><span><strong>{{ rule.title }}</strong> · {{ rule.body }}</span></li>
        </ul>
        <div class="card-actions"><button type="button" class="primary-button" @click="rulesOpen = false">知道了</button></div>
      </section>
    </div>

    <section id="statistics" class="settings-card">
      <div class="page-heading"><div><h2>战绩统计</h2><p class="muted">数据来自已完成的正式对弈记录。</p></div>
        <button type="button" @click="refreshMatchStats">刷新统计</button></div>
      <div class="stats-grid" aria-label="对局统计">
        <div><strong>{{ totalMatches }}</strong><span>总对局</span></div>
        <div><strong>{{ wins }}</strong><span>人机胜局</span></div>
        <div><strong>{{ losses }}</strong><span>人机负局</span></div>
        <div><strong>{{ draws }}</strong><span>和棋</span></div>
        <div><strong>{{ aiMatches.length }}</strong><span>人机对局</span></div>
        <div><strong>{{ localMatches }}</strong><span>本地双人局</span></div>
        <div><strong>{{ aiWinRate }}%</strong><span>人机胜率</span></div>
        <div><strong>{{ localRedWins }}</strong><span>本地红方胜局</span></div>
        <div><strong>{{ localBlackWins }}</strong><span>本地黑方胜局</span></div>
      </div>
      <p v-if="statsMessage" role="status">{{ statsMessage }}</p>
      <ul class="branch-list">
        <li v-for="match in matches.slice(0, 8)" :key="match.id">
          <span>{{ match.mode === 'ai' ? '人机' : '本地双人' }} · {{ match.result?.type === 'draw' ? '和棋' : match.result?.type === 'win' ? (match.result.winner === 1 ? '红方胜' : '黑方胜') : '未完成' }} · {{ new Date(match.finishedAt ?? match.startedAt).toLocaleString() }}</span>
        </li>
      </ul>
      <div v-if="matches.length === 0" class="workspace-empty-state stats-empty-state">
        <h3>暂无已完成的对局记录</h3>
        <p>完成一局人机或本地双人对弈后，胜负、胜率和最近对局会显示在这里。</p>
        <div class="card-actions">
          <button type="button" class="primary-button" @click="router.push('/play')">开始对弈</button>
          <button type="button" @click="router.push('/analysis')">分析新局</button>
        </div>
      </div>
    </section>

    <section id="achievements" class="settings-card">
      <div class="page-heading"><div><h2>成就</h2><p class="muted">成就根据已保存的正式对局和题库进度自动解锁。</p></div>
        <span>{{ achievements.filter((item) => item.unlocked).length }} / {{ achievements.length }} 已解锁</span></div>
      <ul class="branch-list achievement-list">
        <li v-for="item in achievements" :key="item.id">
          <span><strong>{{ item.title }}</strong> · {{ item.description }}</span>
          <span :aria-label="item.unlocked ? '已解锁' : '未解锁'">{{ item.unlocked ? '已解锁' : '未解锁' }}</span>
        </li>
      </ul>
    </section>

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


<style scoped>
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 12px;
  margin: 16px 0;
}
.stats-grid > div {
  display: grid;
  gap: 4px;
  padding: 14px;
  border: 1px solid var(--border, #d8c9ad);
  border-radius: 12px;
}
.stats-grid strong {
  font-size: 1.45rem;
  font-variant-numeric: tabular-nums;
}
.stats-grid span {
  color: var(--muted, #766b5d);
  font-size: .88rem;
}
.help-overlay {
  position: fixed;
  z-index: 80;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgb(18 24 29 / 62%);
}
.help-dialog {
  width: min(100%, 560px);
  max-height: min(82vh, 720px);
  overflow: auto;
  padding: 24px;
  border: 1px solid var(--border, #d8c9ad);
  border-radius: 18px;
  background: var(--surface, #fffaf0);
  box-shadow: 0 18px 56px rgb(0 0 0 / 28%);
}
.help-dialog h2 { margin: 8px 0 14px; }
.help-dialog p { line-height: 1.75; }
.help-progress { display: flex; gap: 8px; margin: 20px 0; }
.help-progress span { flex: 1; height: 5px; border-radius: 99px; background: var(--border, #d8c9ad); }
.help-progress span.active { background: var(--accent, #9b7137); }
.rules-dialog { width: min(100%, 720px); }
.rules-dialog .branch-list { padding-left: 20px; }
#game, #statistics, #achievements {
  scroll-margin-top: 24px;
}
</style>
