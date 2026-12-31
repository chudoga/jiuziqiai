<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { Game } from '../../domain/game';
import { usePuzzleStore } from '../../stores/puzzleStore';
import { useStorageDatabase } from '../../storage/injection';
import { SettingsRepository } from '../../storage/repositories';
import { PUZZLE_CATALOG, solvePuzzleLine, type PuzzleDefinition, type PuzzleSolutionStep } from './catalog';
import { useUiPreferences } from '../../services/uiPreferences';

type PuzzleFilter = 'all' | 'unsolved' | 'solved' | 'favorites' | 'wrong';

interface PuzzleSession {
  puzzleId: string;
  serialized: string;
  status: 'solving' | 'failed';
  attempts: number;
  hintsUsed: number;
  solutionCursor: number;
  hintVisible: boolean;
}

interface PuzzleProgress {
  solved: string[];
  wrong: Record<string, number>;
  hints: Record<string, number>;
  favorites: string[];
  filter: PuzzleFilter;
  activeSession: PuzzleSession | null;
}

interface PuzzleGroup {
  level: PuzzleDefinition['level'];
  label: string;
  puzzles: Array<PuzzleDefinition & { preview: Game['snapshot'] }>;
}

const settings = new SettingsRepository(useStorageDatabase());
const { preferences } = useUiPreferences();
const puzzleStore = usePuzzleStore();
const { status, attempts, hintsUsed } = storeToRefs(puzzleStore);
const { game, snapshot, phase, selectedPoint, legalMoves, legalRemovals, threatPoints, handlePointClick } =
  useGameBoardInteraction('puzzle');

const filter = ref<PuzzleFilter>('all');
const progress = ref<PuzzleProgress>({
  solved: [],
  wrong: {},
  hints: {},
  favorites: [],
  filter: 'all',
  activeSession: null,
});
const activeSession = ref<PuzzleSession | null>(null);
const selectedId = ref<string | null>(null);
const solutionLine = ref<PuzzleSolutionStep[]>([]);
const solutionCursor = ref(0);
const hintVisible = ref(false);
const isApplyingOpponentMove = ref(false);
const message = ref('选择一道残局题开始挑战。');
const loading = ref(true);
const pendingSessionSaves = ref(0);
const savingSession = computed(() => pendingSessionSaves.value > 0);

const previewById = new Map(
  PUZZLE_CATALOG.map((puzzle) => [puzzle.id, Game.fromFEN(puzzle.fen).snapshot] as const),
);
const selectedPuzzle = computed(() => PUZZLE_CATALOG.find((item) => item.id === selectedId.value) ?? null);
const solution = computed(() => {
  const next = solutionLine.value[solutionCursor.value];
  return next?.player === 1
    ? { from: next.from, to: next.to, remove: next.remove }
    : null;
});
const visiblePuzzles = computed(() => PUZZLE_CATALOG.filter((item) => {
  if (filter.value === 'solved') return progress.value.solved.includes(item.id);
  if (filter.value === 'unsolved') return !progress.value.solved.includes(item.id);
  if (filter.value === 'favorites') return progress.value.favorites.includes(item.id);
  if (filter.value === 'wrong') return (progress.value.wrong[item.id] ?? 0) > 0;
  return true;
}));
const puzzleGroups = computed<PuzzleGroup[]>(() => {
  const groups: Array<{ level: PuzzleDefinition['level']; label: string }> = [
    { level: 'beginner', label: '初级 · 2 步目标' },
    { level: 'intermediate', label: '中级 · 3 步目标' },
    { level: 'advanced', label: '高级 · 4 步目标' },
  ];
  return groups.map((group) => ({
    ...group,
    puzzles: visiblePuzzles.value
      .filter((puzzle) => puzzle.level === group.level)
      .map((puzzle) => ({ ...puzzle, preview: previewById.get(puzzle.id)! })),
  })).filter((group) => group.puzzles.length > 0);
});
const solvedCount = computed(() => progress.value.solved.length);
const statusLabel = computed(() => ({
  idle: '待开始',
  solving: '进行中',
  solved: '已完成',
  failed: '需要重试',
})[status.value]);
const levelLabel = (level: PuzzleDefinition['level']): string =>
  level === 'beginner' ? '初级' : level === 'intermediate' ? '中级' : '高级';

function normalizeIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const validIds = new Set(PUZZLE_CATALOG.map((puzzle) => puzzle.id));
  return [...new Set(value.filter((id): id is string => typeof id === 'string' && validIds.has(id)))];
}
function normalizeCounts(value: unknown): Record<string, number> {
  if (!value || typeof value !== 'object') return {};
  const validIds = new Set(PUZZLE_CATALOG.map((puzzle) => puzzle.id));
  return Object.fromEntries(Object.entries(value)
    .filter(([id, count]) => validIds.has(id) && typeof count === 'number' && Number.isFinite(count))
    .map(([id, count]) => [id, Math.max(0, Math.floor(count as number))]));
}
function isPuzzleSession(value: unknown): value is PuzzleSession {
  if (!value || typeof value !== 'object') return false;
  const session = value as Partial<PuzzleSession>;
  return typeof session.puzzleId === 'string' &&
    PUZZLE_CATALOG.some((puzzle) => puzzle.id === session.puzzleId) &&
    typeof session.serialized === 'string' &&
    (session.status === 'solving' || session.status === 'failed') &&
    typeof session.attempts === 'number' &&
    typeof session.hintsUsed === 'number' &&
    typeof session.solutionCursor === 'number' &&
    typeof session.hintVisible === 'boolean';
}

async function loadProgress(): Promise<void> {
  try {
    const saved = await settings.get<unknown>('puzzle-progress', null);
    if (saved && typeof saved === 'object') {
      const value = saved as Partial<PuzzleProgress>;
      const filters: PuzzleFilter[] = ['all', 'unsolved', 'solved', 'favorites', 'wrong'];
      filter.value = filters.includes(value.filter as PuzzleFilter) ? value.filter as PuzzleFilter : 'all';
      activeSession.value = isPuzzleSession(value.activeSession) ? {
        ...value.activeSession,
        attempts: Math.max(0, Math.floor(value.activeSession.attempts)),
        hintsUsed: Math.max(0, Math.floor(value.activeSession.hintsUsed)),
        solutionCursor: Math.max(0, Math.floor(value.activeSession.solutionCursor)),
      } : null;
      progress.value = {
        solved: normalizeIds(value.solved),
        wrong: normalizeCounts(value.wrong),
        hints: normalizeCounts(value.hints),
        favorites: normalizeIds(value.favorites),
        filter: filter.value,
        activeSession: activeSession.value,
      };
    }
  } catch (error) {
    message.value = error instanceof Error ? error.message : '读取题库进度失败。';
  } finally {
    loading.value = false;
  }
}

async function saveProgress(): Promise<void> {
  progress.value.filter = filter.value;
  progress.value.activeSession = activeSession.value;
  try {
    await settings.set('puzzle-progress', {
      solved: [...progress.value.solved],
      wrong: { ...progress.value.wrong },
      hints: { ...progress.value.hints },
      favorites: [...progress.value.favorites],
      filter: filter.value,
      activeSession: activeSession.value ? { ...activeSession.value } : null,
    });
  } catch (error) {
    message.value = error instanceof Error ? error.message : '保存题库进度失败。';
  }
}

async function saveSession(): Promise<void> {
  pendingSessionSaves.value += 1;
  try {
    const puzzle = selectedPuzzle.value;
    if (!puzzle || status.value === 'idle' || status.value === 'solved') {
      activeSession.value = null;
    } else {
      activeSession.value = {
        puzzleId: puzzle.id,
        serialized: game.serialize(),
        status: status.value as 'solving' | 'failed',
        attempts: attempts.value,
        hintsUsed: hintsUsed.value,
        solutionCursor: solutionCursor.value,
        hintVisible: hintVisible.value,
      };
    }
    await saveProgress();
  } finally {
    pendingSessionSaves.value = Math.max(0, pendingSessionSaves.value - 1);
  }
}

function startPuzzle(puzzle: PuzzleDefinition): void {
  try {
    const line = solvePuzzleLine(puzzle);
    selectedId.value = puzzle.id;
    solutionLine.value = line;
    solutionCursor.value = 0;
    hintVisible.value = false;
    game.loadFEN(puzzle.fen);
    if (line.length === 0) {
      puzzleStore.clear();
      activeSession.value = null;
      message.value = '当前求解器无法确认这道题的强制胜着，暂不计入成绩。';
      void saveProgress();
      return;
    }
    puzzleStore.start(puzzle.id, puzzle.level);
    message.value = '红方先行。请找出能在 ' + puzzle.movesToWin + ' 步内取胜的着法。';
    void saveSession();
  } catch (error) {
    message.value = error instanceof Error ? error.message : '题目加载失败。';
  }
}

function recordMatchesStep(
  record: ReturnType<typeof Game.deserialize>['records'][number],
  step: PuzzleSolutionStep,
): boolean {
  return record.player === step.player &&
    record.from === (step.from < 0 ? null : step.from) &&
    record.to === step.to &&
    record.remove === (step.remove < 0 ? null : step.remove);
}

function applySolutionStep(step: PuzzleSolutionStep): boolean {
  const moved = step.from < 0 ? game.place(step.to) : game.move(step.from, step.to);
  if (!moved) return false;
  return step.remove < 0 || game.remove(step.remove);
}

async function onPositionChanged(): Promise<void> {
  if (isApplyingOpponentMove.value) return;
  const puzzle = selectedPuzzle.value;
  if (!puzzle || status.value !== 'solving' || phase.value === 'removing') return;
  const records = Game.deserialize(game.serialize()).records;
  const last = records.at(-1);
  const expected = solutionLine.value[solutionCursor.value];
  if (!last || !expected || expected.player !== 1 || last.player !== 1) return;

  if (!recordMatchesStep(last, expected)) {
    puzzleStore.recordAttempt(false);
    progress.value.wrong[puzzle.id] = (progress.value.wrong[puzzle.id] ?? 0) + 1;
    hintVisible.value = false;
    message.value = '这一步不是本题的解法。可以重试或查看提示。';
    return;
  }

  solutionCursor.value += 1;
  hintVisible.value = false;
  const reply = solutionLine.value[solutionCursor.value];
  if (reply?.player === 2) {
    isApplyingOpponentMove.value = true;
    const applied = applySolutionStep(reply);
    if (applied) {
      solutionCursor.value += 1;
    } else {
      puzzleStore.recordAttempt(false);
      progress.value.wrong[puzzle.id] = (progress.value.wrong[puzzle.id] ?? 0) + 1;
      message.value = '守方回应无法应用，请重试本题。';
    }
    await nextTick();
    isApplyingOpponentMove.value = false;
    if (!applied) return;
  }

  if (solutionLine.value[solutionCursor.value]?.player !== 1) {
    puzzleStore.recordAttempt(true);
    if (!progress.value.solved.includes(puzzle.id)) progress.value.solved.push(puzzle.id);
    message.value = '正确！已完成本题的强制胜着。';
  } else {
    message.value = '正确，守方已回应。请继续寻找下一步。';
  }
}

let positionChangeQueue = Promise.resolve();
watch(() => game.revision, () => {
  // Board actions can publish several revisions in one user gesture (move + removal).
  // Serialize puzzle evaluation so overlapping async watchers cannot consume the same
  // record twice or race the automatic reply/session snapshot.
  positionChangeQueue = positionChangeQueue.then(async () => {
    await onPositionChanged();
    await saveSession();
  }).catch((error: unknown) => {
    message.value = error instanceof Error ? error.message : '更新题目进度失败。';
  });
});
watch(filter, () => {
  if (!loading.value) void saveProgress();
});

function retryPuzzle(): void {
  const puzzle = selectedPuzzle.value;
  if (!puzzle) return;
  const line = solvePuzzleLine(puzzle);
  if (line.length === 0) {
    message.value = '当前求解器无法重新确认这道题。';
    return;
  }
  solutionLine.value = line;
  solutionCursor.value = 0;
  hintVisible.value = false;
  game.loadFEN(puzzle.fen);
  puzzleStore.retry();
  message.value = '已重新开始。红方先行，请继续挑战。';
  void saveSession();
}

function useHint(): void {
  const puzzle = selectedPuzzle.value;
  if (!puzzle || !solution.value || status.value !== 'solving' || phase.value === 'removing' || isApplyingOpponentMove.value) return;
  puzzleStore.useHint();
  hintVisible.value = true;
  progress.value.hints[puzzle.id] = (progress.value.hints[puzzle.id] ?? 0) + 1;
  message.value = solution.value.from >= 0
    ? '提示：从点位 ' + (solution.value.from + 1) + ' 移动到点位 ' + (solution.value.to + 1) +
      (solution.value.remove >= 0 ? '，并吃掉点位 ' + (solution.value.remove + 1) + '。' : '。')
    : '提示：尝试落在点位 ' + (solution.value.to + 1) + '。';
  void saveSession();
}

function toggleFavorite(id: string): void {
  progress.value.favorites = progress.value.favorites.includes(id)
    ? progress.value.favorites.filter((item) => item !== id)
    : [...progress.value.favorites, id];
  void saveProgress();
}

function randomChallenge(): void {
  const unsolved = PUZZLE_CATALOG.filter((puzzle) => !progress.value.solved.includes(puzzle.id));
  const pool = unsolved.length > 0 ? unsolved : PUZZLE_CATALOG;
  const puzzle = pool[Math.floor(Math.random() * pool.length)];
  if (puzzle) startPuzzle(puzzle);
}

function continuePuzzle(): void {
  const session = activeSession.value;
  if (!session) return;
  const puzzle = PUZZLE_CATALOG.find((item) => item.id === session.puzzleId);
  if (!puzzle) {
    activeSession.value = null;
    void saveProgress();
    return;
  }
  const line = solvePuzzleLine(puzzle);
  if (line.length === 0) {
    message.value = '无法恢复该题的解题线路，请重新开始。';
    return;
  }
  selectedId.value = puzzle.id;
  solutionLine.value = line;
  solutionCursor.value = Math.min(session.solutionCursor, line.length);
  hintVisible.value = session.hintVisible;
  game.loadSerialized(session.serialized);
  puzzleStore.restoreSession(
    puzzle.id,
    puzzle.level,
    session.status,
    session.attempts,
    session.hintsUsed,
  );
  message.value = session.status === 'failed'
    ? '已恢复上次练习。当前局面需要重试。'
    : '已恢复上次练习，请继续寻找胜着。';
}

function returnToCatalog(): void {
  selectedId.value = null;
  solutionLine.value = [];
  solutionCursor.value = 0;
  hintVisible.value = false;
  message.value = '选择一道残局题开始挑战。';
}

void loadProgress();
</script>

<template>
  <section class="workspace-page feature-page">
    <div class="page-heading">
      <div>
        <p class="eyebrow">WORKSPACE / PUZZLES</p>
        <h1>残局题库</h1>
        <p class="muted">30 道残局，按难度分组；练习进度、错题、提示、收藏和当前局面自动保存。</p>
      </div>
      <div class="puzzle-header-actions">
        <button v-if="activeSession" type="button" :disabled="loading || savingSession" @click="continuePuzzle">继续练习</button>
        <button type="button" class="primary" :disabled="loading" @click="randomChallenge">随机挑战</button>
        <span class="state-chip">{{ solvedCount }} / {{ PUZZLE_CATALOG.length }} 已完成</span>
      </div>
    </div>
    <div class="puzzle-workspace" :data-saving-session="savingSession">
      <aside class="feature-card puzzle-list-panel">
        <div class="card-heading"><h2>题目列表</h2><span>{{ visiblePuzzles.length }} 题</span></div>
        <label class="puzzle-filter">筛选题目
          <select v-model="filter" aria-label="筛选" :disabled="loading">
            <option value="all">全部题目</option>
            <option value="unsolved">未完成</option>
            <option value="solved">已完成</option>
            <option value="favorites">我的收藏</option>
            <option value="wrong">错题</option>
          </select>
        </label>
        <div class="puzzle-list" aria-label="残局题目列表">
          <section v-for="group in puzzleGroups" :key="group.level" class="puzzle-group">
            <div class="puzzle-group-heading">
              <h3>{{ group.label }}</h3>
              <span>{{ group.puzzles.length }}</span>
            </div>
            <article
              v-for="puzzle in group.puzzles"
              :key="puzzle.id"
              class="puzzle-card"
              :class="{ 'is-selected': selectedId === puzzle.id }"
              :data-puzzle-id="puzzle.id"
            >
              <div class="puzzle-preview" aria-hidden="true">
                <BoardCanvas
                  :snapshot="puzzle.preview"
                  :interactive="false"
                  :disabled="true"
                  :show-coordinates="false"
                  :piece-patterns="preferences.piecePatterns"
                  :aria-label="puzzle.title + '局面预览'"
                />
              </div>
              <div class="puzzle-card-content">
                <div class="puzzle-card-title">
                  <strong>{{ puzzle.title }}</strong>
                  <span v-if="progress.solved.includes(puzzle.id)" class="puzzle-solved-mark">完成</span>
                  <span v-else-if="progress.favorites.includes(puzzle.id)" class="puzzle-favorite-mark">★</span>
                </div>
                <p>{{ puzzle.movesToWin }} 步内取胜 · 红方先走</p>
                <p>错误 {{ progress.wrong[puzzle.id] ?? 0 }} 次 · 提示 {{ progress.hints[puzzle.id] ?? 0 }} 次</p>
                <div class="puzzle-card-actions">
                  <button
                    type="button"
                    class="primary"
                    :data-puzzle-id="puzzle.id"
                    :aria-pressed="selectedId === puzzle.id"
                    :disabled="loading"
                    @click="startPuzzle(puzzle)"
                  >{{ selectedId === puzzle.id ? '重新挑战' : '开始挑战' }}</button>
                  <button
                    type="button"
                    :aria-pressed="progress.favorites.includes(puzzle.id)"
                    :aria-label="progress.favorites.includes(puzzle.id) ? '取消收藏 ' + puzzle.title : '收藏 ' + puzzle.title"
                    :disabled="loading"
                    @click="toggleFavorite(puzzle.id)"
                  >{{ progress.favorites.includes(puzzle.id) ? '★' : '☆' }}</button>
                </div>
              </div>
            </article>
          </section>
          <div v-if="!loading && visiblePuzzles.length === 0" class="workspace-empty-state puzzle-empty-state">
            <h3>{{ filter === 'all' ? '题库暂时没有可用题目' : '当前筛选没有题目' }}</h3>
            <p v-if="filter === 'favorites'">收藏题目后，可以在这里集中练习。</p>
            <p v-else-if="filter === 'solved'">完成题目后，已解开的残局会显示在这里。</p>
            <p v-else-if="filter === 'unsolved'">当前没有待完成的题目，可以查看全部题目。</p>
            <p v-else-if="filter === 'wrong'">练习中答错的题目会自动加入错题筛选。</p>
            <p v-else>题库加载完成后，题目会显示在这里。</p>
            <div class="card-actions">
              <button type="button" class="primary" @click="filter = 'all'">查看全部题目</button>
            </div>
          </div>
        </div>
      </aside>

      <section class="feature-card puzzle-board-panel">
        <div class="card-heading">
          <h2>{{ selectedPuzzle ? selectedPuzzle.title + ' · 挑战中' : '挑战棋盘' }}</h2>
          <div class="puzzle-board-heading-actions">
            <span v-if="selectedPuzzle">{{ statusLabel }}</span>
            <button v-if="selectedPuzzle" type="button" @click="returnToCatalog">返回题库</button>
          </div>
        </div>
        <template v-if="selectedPuzzle">
          <BoardCanvas
            :snapshot="snapshot"
            :selected-point="selectedPoint"
            :legal-moves="legalMoves"
            :legal-removals="legalRemovals"
            :threat-points="preferences.threatWarning ? threatPoints : []"
            :show-coordinates="preferences.coordinates"
            :arrows="hintVisible && phase !== 'removing' && solution && solution.from >= 0 ? [{ from: solution.from, to: solution.to }] : []"
            :disabled="status !== 'solving' || isApplyingOpponentMove"
            @point-click="handlePointClick"
          />
          <p class="challenge-message" role="status">{{ message }}</p>
        </template>
        <div v-else class="puzzle-empty-state">
          <strong>先从左侧选择一道残局题</strong>
          <p class="muted">每道题都有独立棋盘预览。红方先行，守方会按题目解题线路响应。</p>
        </div>
      </section>

      <aside class="settings-card puzzle-detail-panel">
        <h2>题目详情</h2>
        <template v-if="selectedPuzzle">
          <p><strong>{{ selectedPuzzle.title }}</strong></p>
          <p class="muted">{{ levelLabel(selectedPuzzle.level) }} · {{ selectedPuzzle.movesToWin }} 步内取胜</p>
          <p class="muted">红方先行 · 守方自动回应</p>
          <p class="muted">错误 {{ progress.wrong[selectedPuzzle.id] ?? 0 }} 次 · 提示 {{ progress.hints[selectedPuzzle.id] ?? 0 }} 次</p>
          <div class="card-actions puzzle-detail-actions">
            <button type="button" class="primary" @click="retryPuzzle">重新挑战</button>
            <button type="button" @click="useHint" :disabled="status !== 'solving' || !solution || phase === 'removing' || isApplyingOpponentMove">查看提示</button>
            <button
              type="button"
              :aria-pressed="progress.favorites.includes(selectedPuzzle.id)"
              @click="toggleFavorite(selectedPuzzle.id)"
            >{{ progress.favorites.includes(selectedPuzzle.id) ? '★ 已收藏' : '☆ 收藏题目' }}</button>
            <button type="button" :disabled="loading" @click="randomChallenge">随机挑战</button>
          </div>
          <p class="muted">本次尝试 {{ attempts }} 次 · 已用提示 {{ hintsUsed }} 次</p>
        </template>
        <template v-else>
          <p class="muted">从题目卡片选择一道题，查看难度、目标和练习记录。</p>
          <button type="button" :disabled="loading" @click="randomChallenge">随机开始</button>
        </template>
        <p v-if="loading" class="muted">正在读取练习进度…</p>
        <p class="muted">{{ solvedCount }} 道已完成，共 {{ PUZZLE_CATALOG.length }} 道题。</p>
      </aside>
    </div>
  </section>
</template>
