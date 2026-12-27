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
  useGameBoardInteraction('puzzle');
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
        <p class="muted">选择题目，在棋盘上完成挑战；进度、收藏、错误与提示记录会自动保存。</p>
      </div>
      <span class="state-chip">{{ solvedCount }} / {{ PUZZLE_CATALOG.length }} 已完成</span>
    </div>
    <div class="puzzle-workspace">
      <aside class="feature-card puzzle-list-panel">
        <div class="card-heading"><h2>题目列表</h2><span>{{ visiblePuzzles.length }} 题</span></div>
        <div class="puzzle-list" aria-label="残局题目列表">
          <button v-for="(puzzle, index) in visiblePuzzles" :key="puzzle.id" type="button"
            :data-puzzle-id="puzzle.id" :aria-pressed="selectedId === puzzle.id"
            @click="startPuzzle(puzzle)">
            <span>{{ index + 1 }}. {{ puzzle.title }}</span>
            <small>{{ progress.solved.includes(puzzle.id) ? '已完成' : puzzle.level === 'beginner' ? '初级' : puzzle.level === 'intermediate' ? '中级' : '高级' }}</small>
          </button>
          <p v-if="!loading && visiblePuzzles.length === 0" class="muted">当前筛选没有题目。</p>
        </div>
      </aside>
      <section class="feature-card puzzle-board-panel">
        <div class="card-heading">
          <h2>{{ selectedPuzzle ? selectedPuzzle.title + ' · 挑战中' : '挑战棋盘' }}</h2>
          <span v-if="selectedPuzzle">{{ status === 'solving' ? '进行中' : status }}</span>
        </div>
        <template v-if="selectedPuzzle">
          <BoardCanvas :snapshot="snapshot" :selected-point="selectedPoint" :legal-moves="legalMoves"
            :legal-removals="legalRemovals" :threat-points="preferences.threatWarning ? threatPoints : []"
            :show-coordinates="preferences.coordinates"
            :arrows="hintVisible && solution ? [{ from: solution.from, to: solution.to }] : []"
            :disabled="status !== 'solving'" @point-click="handlePointClick" />
          <p class="challenge-message" role="status">{{ message }}</p>
        </template>
        <div v-else class="puzzle-empty-state">
          <strong>先从左侧选择一道残局题</strong>
          <p class="muted">棋盘将在这里显示。你可以按难度筛选，也可以随机开始一题。</p>
        </div>
      </section>
      <aside class="settings-card puzzle-detail-panel">
        <h2>题目详情</h2>
        <label>筛选题目
          <select v-model="filter" aria-label="筛选">
            <option value="all">全部题目</option>
            <option value="unsolved">未完成</option>
            <option value="solved">已完成</option>
            <option value="favorites">我的收藏</option>
          </select>
        </label>
        <template v-if="selectedPuzzle">
          <p><strong>{{ selectedPuzzle.title }}</strong></p>
          <p class="muted">{{ selectedPuzzle.level === 'beginner' ? '初级' : selectedPuzzle.level === 'intermediate' ? '中级' : '高级' }} · {{ selectedPuzzle.movesToWin }} 步内取胜</p>
          <p class="muted">错误 {{ progress.wrong[selectedPuzzle.id] ?? 0 }} 次 · 提示 {{ progress.hints[selectedPuzzle.id] ?? 0 }} 次</p>
          <div class="card-actions puzzle-detail-actions">
            <button type="button" class="primary" @click="retryPuzzle">重新挑战</button>
            <button type="button" @click="useHint" :disabled="status !== 'solving'">查看提示</button>
            <button type="button" :aria-pressed="progress.favorites.includes(selectedPuzzle.id)"
              @click="toggleFavorite(selectedPuzzle.id)">
              {{ progress.favorites.includes(selectedPuzzle.id) ? '★ 已收藏' : '☆ 收藏题目' }}
            </button>
            <button type="button" @click="startPuzzle(PUZZLE_CATALOG[Math.floor(Math.random() * PUZZLE_CATALOG.length)]!)">随机一题</button>
          </div>
          <p class="muted">本次尝试 {{ attempts }} 次 · 已用提示 {{ hintsUsed }} 次</p>
        </template>
        <template v-else>
          <p class="muted">从左侧题目列表选择一道题，查看难度、目标和挑战记录。</p>
          <button type="button" @click="startPuzzle(PUZZLE_CATALOG[Math.floor(Math.random() * PUZZLE_CATALOG.length)]!)">随机开始</button>
        </template>
        <p v-if="loading" class="muted">正在读取练习进度…</p>
        <p class="muted">{{ solvedCount }} 道已完成，共 {{ PUZZLE_CATALOG.length }} 道题。</p>
      </aside>
    </div>
  </section>
</template>
