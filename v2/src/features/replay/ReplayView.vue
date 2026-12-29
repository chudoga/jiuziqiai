<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { Game } from '../../domain/game';
import type { GameSnapshot } from '../../domain/types';
import { GameRepository } from '../../storage/repositories';
import { useStorageDatabase } from '../../storage/injection';
import { useGameDomainStore } from '../../stores/gameStore';
import { useUiPreferences } from '../../services/uiPreferences';
import { requestTextDialog, showToast } from '../../services/feedback';
import { shouldIgnoreWorkspaceShortcut } from '../../services/keyboardShortcuts';

const route = useRoute();
const router = useRouter();
const repository = new GameRepository(useStorageDatabase());
const analysisGame = useGameDomainStore('analysis');
const { preferences } = useUiPreferences();
const savedGames = ref<Awaited<ReturnType<GameRepository['list']>>>([]);
const frames = ref<GameSnapshot[]>([]);
const records = ref<ReturnType<typeof Game.deserialize>['records']>([]);
const index = ref(0);
const selectedGameId = ref('');
const error = ref('');
const message = ref('');
const isPlaying = ref(false);
let playbackTimer: ReturnType<typeof globalThis.setInterval> | null = null;
const current = computed(() => frames.value[index.value] ?? null);
const favoritesOnly = computed(() => route.query.filter === 'favorites');
const emptyTitle = computed(() => favoritesOnly.value ? '收藏夹还是空的' : '还没有保存的棋谱');
const emptyDescription = computed(() => favoritesOnly.value
  ? '在分析或对弈页面收藏一局棋谱后，它就会出现在这里。'
  : '完成一局对弈并保存棋谱后，就能在这里逐步回放，也可以从历史局面继续分析。');
const currentFen = computed(() => current.value ? Game.fromSnapshot(current.value).toFEN() : '');
const selectedGameName = computed(() =>
  savedGames.value.find((item) => item.id === selectedGameId.value)?.name ?? '九子棋棋谱',
);
const notation = computed(() => {
  const moves = records.value.map((record, moveIndex) => {
    const player = record.player === 1 ? '红' : '黑';
    const action = record.kind === 'place'
      ? '落子 ' + (record.to + 1)
      : (Number(record.from) + 1) + ' → ' + (record.to + 1);
    const removal = record.remove === null ? '' : '，吃 ' + (record.remove + 1);
    return (moveIndex + 1) + '. ' + player + ' ' + action + removal;
  });
  const initialFen = frames.value[0] ? Game.fromSnapshot(frames.value[0]).toFEN() : '';
  return '九子棋棋谱：' + selectedGameName.value +
    '\n初始局面 FEN：' + initialFen +
    '\n\n' + moves.join('\n') +
    '\n\n当前局面 FEN：' + currentFen.value;
});

function stopPlayback(): void {
  if (playbackTimer) globalThis.clearInterval(playbackTimer);
  playbackTimer = null;
  isPlaying.value = false;
}
function buildFrames(serialized: string): GameSnapshot[] {
  const saved = Game.deserialize(serialized);
  const replay = Game.fromSnapshot(saved.initialSnapshot);
  const result: GameSnapshot[] = [replay.snapshot];
  for (const record of saved.records) {
    const changed = record.kind === 'place'
      ? replay.place(record.to)
      : replay.move(record.from as number, record.to);
    if (!changed) throw new Error('棋谱不是从标准初始局面开始，或包含非法着法，暂时无法回放。');
    if (record.remove !== null && !replay.remove(record.remove)) {
      throw new Error('棋谱包含非法吃子记录。');
    }
    result.push(replay.snapshot);
  }
  return result;
}
async function loadSelected(): Promise<void> {
  stopPlayback();
  error.value = '';
  message.value = '';
  if (!selectedGameId.value) {
    frames.value = [];
    records.value = [];
    return;
  }
  try {
    const saved = await repository.load(selectedGameId.value);
    if (!saved) throw new Error('找不到该棋谱。');
    frames.value = buildFrames(saved.serialize());
    records.value = saved.records;
    index.value = 0;
  } catch (cause) {
    frames.value = [];
    records.value = [];
    error.value = cause instanceof Error ? cause.message : '棋谱加载失败。';
  }
}
function selectGame(event: Event): void {
  selectedGameId.value = (event.target as HTMLSelectElement).value;
  void loadSelected();
}
function goTo(value: number): void {
  index.value = Math.max(0, Math.min(frames.value.length - 1, value));
}
function togglePlayback(): void {
  if (isPlaying.value) { stopPlayback(); return; }
  if (frames.value.length < 2) return;
  if (index.value >= frames.value.length - 1) index.value = 0;
  isPlaying.value = true;
  playbackTimer = globalThis.setInterval(() => {
    if (index.value >= frames.value.length - 1) stopPlayback();
    else index.value += 1;
  }, 700);
}
async function copyText(value: string, label: string): Promise<void> {
  try {
    await globalThis.navigator.clipboard.writeText(value);
    message.value = label + '已复制。';
    showToast(label + '已复制。');
  } catch {
    await requestTextDialog('复制' + label, '剪贴板不可用，请从下方文本框复制内容。', { initialValue: value, readOnly: true }, '完成');
  }
}
function downloadNotation(): void {
  const blob = new globalThis.Blob([notation.value], { type: 'text/plain;charset=utf-8' });
  const url = globalThis.URL.createObjectURL(blob);
  const link = globalThis.document.createElement('a');
  link.href = url;
  link.download = (selectedGameName.value || '九子棋棋谱') + '.txt';
  link.click();
  globalThis.setTimeout(() => globalThis.URL.revokeObjectURL(url), 1000);
  message.value = '文本棋谱已导出。';
}
function continueAnalysis(): void {
  if (!current.value) return;
  analysisGame.loadSnapshot(current.value);
  void router.push('/analysis');
}

function handleReplayShortcut(event: globalThis.KeyboardEvent): void {
  if (shouldIgnoreWorkspaceShortcut(event)) return;
  if (event.key === 'ArrowLeft') {
    event.preventDefault();
    goTo(index.value - 1);
    event.stopPropagation();
  } else if (event.key === 'ArrowRight') {
    event.preventDefault();
    goTo(index.value + 1);
    event.stopPropagation();
  }
}

onMounted(async () => {
  globalThis.document.addEventListener('keydown', handleReplayShortcut, true);
  try {
    savedGames.value = (await repository.list()).filter((item) => item.id !== 'play-recovery');
    if (route.query.filter === 'favorites') {
      const raw = globalThis.localStorage.getItem('jiuziqi.v2.favorite-game-ids');
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      const favoriteIds = new Set(
        Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : [],
      );
      savedGames.value = savedGames.value.filter((item) => favoriteIds.has(item.id));
    }
    const routeId = String(route.params.id ?? '');
    selectedGameId.value = savedGames.value.some((item) => item.id === routeId)
      ? routeId : savedGames.value[0]?.id ?? '';
    await loadSelected();
    if (selectedGameId.value && frames.value.length > 1) {
      try {
        const key = 'jiuziqi.v2.replayed-game-ids';
        const raw = globalThis.localStorage.getItem(key);
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        const ids = Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : [];
        if (!ids.includes(selectedGameId.value)) {
          globalThis.localStorage.setItem(key, JSON.stringify([...ids, selectedGameId.value]));
        }
      } catch {
        // Replay remains available if browser storage is disabled.
      }
    }
    if (route.query.filter === 'favorites') {
      message.value = savedGames.value.length ? '已显示收藏的棋谱。' : '收藏夹暂时为空。';
    }
    if (route.query.action === 'export') {
      if (frames.value.length) downloadNotation();
      else message.value = '当前没有可导出的棋谱。';
      await router.replace({ query: { ...route.query, action: undefined } });
    }
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '无法读取棋谱列表。';
  }
});
onBeforeUnmount(() => {
  globalThis.document.removeEventListener('keydown', handleReplayShortcut, true);
  stopPlayback();
});
</script>

<template>
  <section class="workspace-page feature-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">WORKSPACE / REPLAY</p>
        <h1>棋谱回放</h1>
        <p class="muted">逐步回放保存的对局，导出文本棋谱，或从任意历史局面继续分析。</p>
      </div>
    </div>
    <div class="feature-toolbar">
      <label>已保存对局
        <select :value="selectedGameId" @change="selectGame">
          <option value="">请选择棋局</option>
          <option v-for="item in savedGames" :key="item.id" :value="item.id">{{ item.name }}</option>
        </select>
      </label>
      <span>{{ frames.length ? '第 ' + index + ' / ' + (frames.length - 1) + ' 步' : '暂无可回放棋谱' }}</span>
    </div>
    <p v-if="error" class="error-text" role="alert">{{ error }}</p>
    <p v-if="message" class="challenge-message" role="status">{{ message }}</p>
    <div v-if="savedGames.length === 0" class="workspace-empty-state replay-empty-state">
      <h2>{{ emptyTitle }}</h2>
      <p>{{ emptyDescription }}</p>
      <div class="card-actions">
        <button type="button" class="primary-button" @click="router.push('/play')">开始对弈</button>
        <button type="button" @click="router.push('/analysis')">返回分析主页</button>
      </div>
    </div>
    <div v-else-if="!current" class="workspace-empty-state replay-empty-state">
      <h2>选择一局棋谱开始回放</h2>
      <p>从上方列表选择已保存的对局。</p>
    </div>
    <div v-if="current" class="replay-layout">
      <section class="board-region replay-board-panel">
        <BoardCanvas :snapshot="current" :disabled="true" :show-coordinates="preferences.coordinates" :piece-patterns="preferences.piecePatterns" />
        <div class="card-actions replay-controls">
          <button type="button" @click="goTo(0)" :disabled="index === 0">开局</button>
          <button type="button" @click="goTo(index - 1)" :disabled="index === 0">上一步</button>
          <button type="button" @click="goTo(index + 1)" :disabled="index >= frames.length - 1">下一步</button>
          <button type="button" @click="togglePlayback" :disabled="frames.length < 2">{{ isPlaying ? '暂停' : '自动播放' }}</button>
          <button type="button" @click="goTo(frames.length - 1)" :disabled="index >= frames.length - 1">终局</button>
        </div>
        <div class="card-actions replay-export-actions">
          <button type="button" @click="copyText(notation, '文本棋谱')">复制文本棋谱</button>
          <button type="button" @click="downloadNotation">导出文本棋谱</button>
          <button type="button" @click="copyText(currentFen, '当前局面 FEN')">复制当前 FEN</button>
          <button type="button" class="primary" @click="continueAnalysis">从当前局面继续分析</button>
        </div>
      </section>
      <aside class="feature-card replay-move-panel">
        <div class="card-heading"><h2>着法记录</h2><span>{{ records.length }} 步</span></div>
        <button type="button" class="replay-start-row" :aria-pressed="index === 0" @click="goTo(0)">初始局面</button>
        <div class="replay-move-list">
          <button v-for="(record, moveIndex) in records" :key="moveIndex" type="button"
            :aria-pressed="index === moveIndex + 1" @click="goTo(moveIndex + 1)">
            <span>{{ moveIndex + 1 }}.</span>
            <strong>{{ record.kind === 'place' ? '落子 ' + (record.to + 1) : (Number(record.from) + 1) + ' → ' + (record.to + 1) }}</strong>
            <small>{{ index === moveIndex + 1 ? '当前' : '' }}</small>
          </button>
        </div>
      </aside>
    </div>
    <p v-else-if="!error" class="muted">请先在对弈或分析页面保存一局含有棋谱记录的棋局。</p>
  </section>
</template>
