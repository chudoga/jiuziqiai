<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { Game } from '../../domain/game';
import type { GameSnapshot } from '../../domain/types';
import { GameRepository } from '../../storage/repositories';
import { useStorageDatabase } from '../../storage/injection';
import { useUiPreferences } from '../../services/uiPreferences';

const route = useRoute();
const repository = new GameRepository(useStorageDatabase());
const { preferences } = useUiPreferences();
const savedGames = ref<Awaited<ReturnType<GameRepository['list']>>>([]);
const frames = ref<GameSnapshot[]>([]);
const records = ref<ReturnType<typeof Game.deserialize>['records']>([]);
const index = ref(0);
const selectedGameId = ref('');
const error = ref('');
const isPlaying = ref(false);
let playbackTimer: ReturnType<typeof globalThis.setInterval> | null = null;
const current = computed(() => frames.value[index.value] ?? null);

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
  if (!selectedGameId.value) { frames.value = []; records.value = []; return; }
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
onMounted(async () => {
  try {
    savedGames.value = await repository.list();
    const routeId = String(route.params.id ?? '');
    selectedGameId.value = savedGames.value.some((item) => item.id === routeId)
      ? routeId : savedGames.value[0]?.id ?? '';
    await loadSelected();
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '无法读取棋谱列表。';
  }
});
onBeforeUnmount(stopPlayback);
</script>

<template>
  <section class="workspace-page feature-page">
    <div class="page-heading"><div><p class="eyebrow">WORKSPACE / REPLAY</p><h1>棋谱回放</h1>
      <p class="muted">从 2.0 保存的对局中选择棋谱，逐步查看开局到终局，也可自动播放。</p></div></div>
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
    <div v-if="current" class="replay-layout">
      <section class="board-region replay-board-panel">
        <BoardCanvas :snapshot="current" :disabled="true" :show-coordinates="preferences.coordinates" />
        <div class="card-actions replay-controls">
          <button type="button" @click="goTo(0)" :disabled="index === 0">开局</button>
          <button type="button" @click="goTo(index - 1)" :disabled="index === 0">上一步</button>
          <button type="button" @click="goTo(index + 1)" :disabled="index >= frames.length - 1">下一步</button>
          <button type="button" @click="togglePlayback" :disabled="frames.length < 2">{{ isPlaying ? '暂停' : '自动播放' }}</button>
          <button type="button" @click="goTo(frames.length - 1)" :disabled="index >= frames.length - 1">终局</button>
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
