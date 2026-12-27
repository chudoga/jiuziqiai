<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { EndgameSolver } from '../../engine/solver';
import { moveFrom, moveRemoved, moveTo, toBitboards } from '../../engine/bitboard';
import { Game } from '../../domain/game';
import { usePuzzleStore } from '../../stores/puzzleStore';
import { useStorageDatabase } from '../../storage/injection';
import { SettingsRepository } from '../../storage/repositories';
import { PUZZLE_CATALOG, type PuzzleDefinition } from './catalog';
import { useUiPreferences } from '../../services/uiPreferences';

interface PuzzleProgress {
  solved: string[];
  wrong: Record<string, number>;
  hints: Record<string, number>;
  favorites: string[];
}

const settings = new SettingsRepository(useStorageDatabase());
const { preferences } = useUiPreferences();
const puzzleStore = usePuzzleStore();
const { status, attempts, hintsUsed } = storeToRefs(puzzleStore);
const { game, snapshot, phase, selectedPoint, legalMoves, legalRemovals, threatPoints, handlePointClick } =
  useGameBoardInteraction();
const filter = ref<'all' | 'unsolved' | 'solved' | 'favorites'>('all');
const progress = ref<PuzzleProgress>({ solved: [], wrong: {}, hints: {}, favorites: [] });
const selectedId = ref<string | null>(null);
const solution = ref<{ from: number; to: number; remove: number } | null>(null);
const hintVisible = ref(false);
const message = ref('选择一道残局题开始挑战。');
const loading = ref(true);

const selectedPuzzle = computed(() => PUZZLE_CATALOG.find((item) => item.id === selectedId.value) ?? null);
const visiblePuzzles = computed(() => PUZZLE_CATALOG.filter((item) => {
  if (filter.value === 'solved') return progress.value.solved.includes(item.id);
  if (filter.value === 'unsolved') return !progress.value.solved.includes(item.id);
  if (filter.value === 'favorites') return progress.value.favorites.includes(item.id);
  return true;
}));
const solvedCount = computed(() => progress.value.solved.length);

async function loadProgress(): Promise<void> {
  const saved = await settings.get<unknown>('puzzle-progress', null);
  if (saved && typeof saved === 'object') {
    const value = saved as Partial<PuzzleProgress>;
    progress.value = {
      solved: Array.isArray(value.solved) ? value.solved.filter((id): id is string => typeof id === 'string') : [],
      wrong: value.wrong && typeof value.wrong === 'object' ? value.wrong : {},
      hints: value.hints && typeof value.hints === 'object' ? value.hints : {},
      favorites: Array.isArray(value.favorites) ? value.favorites.filter((id): id is string => typeof id === 'string') : [],
    };
  }
  loading.value = false;
}
async function saveProgress(): Promise<void> {
  await settings.set('puzzle-progress', progress.value);
}

function startPuzzle(puzzle: PuzzleDefinition): void {
  try {
    const parsed = Game.fromFEN(puzzle.fen);
    const masks = toBitboards(parsed.snapshot.board, 1);
    const encoded = new EndgameSolver().winningMove(masks.own, masks.opponent, puzzle.movesToWin);
    if (encoded < 0) {
      solution.value = null;
      message.value = '当前求解器无法确认这道题的强制胜着，暂不计入成绩。';
      selectedId.value = puzzle.id;
      return;
    }
    solution.value = { from: moveFrom(encoded), to: moveTo(encoded), remove: moveRemoved(encoded) };
    game.loadFEN(puzzle.fen);
    puzzleStore.start(puzzle.id, puzzle.level);
    hintVisible.value = false;
    message.value = '红方先行。请找出能在 ' + puzzle.movesToWin + ' 步内取胜的着法。';
    selectedId.value = puzzle.id;
  } catch (error) {
    message.value = error instanceof Error ? error.message : '题目加载失败';
  }
}

function matchesSolution(): boolean {
  if (!solution.value) return false;
  const last = Game.deserialize(game.serialize()).records.at(-1);
  return Boolean(last &&
    last.from === (solution.value.from < 0 ? null : solution.value.from) &&
    last.to === solution.value.to &&
    last.remove === (solution.value.remove < 0 ? null : solution.value.remove));
}

function onPositionChanged(): void {
  if (!selectedPuzzle.value || status.value !== 'solving' || phase.value === 'removing') return;
  const records = Game.deserialize(game.serialize()).records;
  if (records.length === 0) return;
  if (matchesSolution()) {
    puzzleStore.recordAttempt(true);
    if (!progress.value.solved.includes(selectedPuzzle.value.id)) progress.value.solved.push(selectedPuzzle.value.id);
    message.value = '正确！已找到强制胜着。';
    void saveProgress();
  } else {
    puzzleStore.recordAttempt(false);
    progress.value.wrong[selectedPuzzle.value.id] = (progress.value.wrong[selectedPuzzle.value.id] ?? 0) + 1;
    message.value = '这一步不是本题的解法。可以重试或查看提示。';
    void saveProgress();
  }
}
watch(() => game.revision, onPositionChanged);

function retryPuzzle(): void {
  if (selectedPuzzle.value) startPuzzle(selectedPuzzle.value);
}
function useHint(): void {
  if (!selectedPuzzle.value || !solution.value || status.value !== 'solving') return;
  puzzleStore.useHint();
  hintVisible.value = true;
  progress.value.hints[selectedPuzzle.value.id] = (progress.value.hints[selectedPuzzle.value.id] ?? 0) + 1;
  message.value = solution.value.from >= 0
    ? '提示：从点位 ' + (solution.value.from + 1) + ' 移动到点位 ' + (solution.value.to + 1) + '。'
    : '提示：尝试落在点位 ' + (solution.value.to + 1) + '。';
  void saveProgress();
}
function toggleFavorite(id: string): void {
  progress.value.favorites = progress.value.favorites.includes(id)
    ? progress.value.favorites.filter((item) => item !== id)
    : [...progress.value.favorites, id];
  void saveProgress();
}
void loadProgress();
</script>

<template>
  <section class="workspace-page feature-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">WORKSPACE / PUZZLES</p>
        <h1>残局题库</h1>
        <p class="muted">30 道残局挑战，按初/中/高级筛选；完成情况、错误次数、提示次数和收藏状态保存在 2.0 独立数据库。</p>
      </div>
      <span class="state-chip">{{ solvedCount }} / {{ PUZZLE_CATALOG.length }} 已完成</span>
    </div>
    <div class="feature-toolbar">
      <label>筛选
        <select v-model="filter">
          <option value="all">全部</option>
          <option value="unsolved">未完成</option>
          <option value="solved">已完成</option>
          <option value="favorites">收藏</option>
        </select>
      </label>
      <button type="button" @click="startPuzzle(PUZZLE_CATALOG[Math.floor(Math.random() * PUZZLE_CATALOG.length)]!)">随机一题</button>
    </div>
    <p v-if="loading" class="muted">正在读取练习进度…</p>
    <div class="puzzle-grid">
      <article v-for="puzzle in visiblePuzzles" :key="puzzle.id" class="feature-card">
        <div class="card-heading">
          <strong>{{ puzzle.title }}</strong>
          <span>{{ puzzle.level === 'beginner' ? '初级' : puzzle.level === 'intermediate' ? '中级' : '高级' }}</span>
        </div>
        <p class="muted">{{ puzzle.movesToWin }} 步内取胜 · 错误 {{ progress.wrong[puzzle.id] ?? 0 }} 次 · 提示 {{ progress.hints[puzzle.id] ?? 0 }} 次</p>
        <div class="card-actions">
          <button type="button" @click="startPuzzle(puzzle)">开始挑战</button>
          <button type="button" :aria-pressed="progress.favorites.includes(puzzle.id)" @click="toggleFavorite(puzzle.id)">
            {{ progress.favorites.includes(puzzle.id) ? '★ 已收藏' : '☆ 收藏' }}
          </button>
        </div>
      </article>
    </div>
    <section v-if="selectedPuzzle" class="active-challenge">
      <div class="card-heading"><h2>{{ selectedPuzzle.title }} · 挑战中</h2><span>{{ status }}</span></div>
      <BoardCanvas :snapshot="snapshot" :selected-point="selectedPoint" :legal-moves="legalMoves"
        :legal-removals="legalRemovals" :threat-points="preferences.threatWarning ? threatPoints : []"
        :show-coordinates="preferences.coordinates"
        :arrows="hintVisible && solution ? [{ from: solution.from, to: solution.to }] : []"
        :disabled="status !== 'solving'" @point-click="handlePointClick" />
      <p class="challenge-message" role="status">{{ message }}</p>
      <div class="card-actions">
        <button type="button" @click="useHint" :disabled="status !== 'solving'">提示</button>
        <button type="button" @click="retryPuzzle">重试</button>
        <span>本次尝试 {{ attempts }} · 已用提示 {{ hintsUsed }}</span>
      </div>
    </section>
    <p v-else-if="!loading && visiblePuzzles.length === 0" class="muted">当前筛选没有题目。</p>
  </section>
</template>
