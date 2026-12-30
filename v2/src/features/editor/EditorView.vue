<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { Game } from '../../domain/game';
import { gridOf } from '../../domain/notation';
import { hitTestBoardPoint } from '../../board/geometry';
import type { Cell, Color, GameSnapshot } from '../../domain/types';
import { GameRepository } from '../../storage/repositories';
import { useStorageDatabase } from '../../storage/injection';
import { useGameDomainStore } from '../../stores/gameStore';
import { useUiPreferences } from '../../services/uiPreferences';
import { requestTextDialog, showToast } from '../../services/feedback';
import { shouldIgnoreWorkspaceShortcut } from '../../services/keyboardShortcuts';

const router = useRouter();
const repository = new GameRepository(useStorageDatabase());
const analysisGame = useGameDomainStore('analysis');
const { game, snapshot, selectedPoint, legalMoves, legalRemovals, threatPoints } =
  useGameBoardInteraction('editor');
const { preferences } = useUiPreferences();

const boardPanel = ref<globalThis.HTMLElement | null>(null);
interface TrayDragState {
  pointerId: number;
  color: Color;
  startX: number;
  startY: number;
  dragging: boolean;
}
let activeTrayDrag: TrayDragState | null = null;
let suppressNextTrayClick = false;

function removeTrayDragListeners(): void {
  globalThis.removeEventListener('pointermove', onTrayPointerMove);
  globalThis.removeEventListener('pointerup', onTrayPointerUp);
  globalThis.removeEventListener('pointercancel', onTrayPointerCancel);
}

function startTrayDrag(color: Color, event: globalThis.PointerEvent): void {
  if (event.button !== 0 || tool.value !== 'place' || snapshot.value.inHand[color] <= 0 || activeTrayDrag) return;
  activeTrayDrag = {
    pointerId: event.pointerId,
    color,
    startX: event.clientX,
    startY: event.clientY,
    dragging: false,
  };
  globalThis.addEventListener('pointermove', onTrayPointerMove);
  globalThis.addEventListener('pointerup', onTrayPointerUp);
  globalThis.addEventListener('pointercancel', onTrayPointerCancel);
}

function onTrayPointerMove(event: globalThis.PointerEvent): void {
  const drag = activeTrayDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) >= 8) {
    drag.dragging = true;
    event.preventDefault();
  }
}

function onTrayPointerUp(event: globalThis.PointerEvent): void {
  const drag = activeTrayDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  activeTrayDrag = null;
  removeTrayDragListeners();
  if (!drag.dragging) return;

  event.preventDefault();
  suppressNextTrayClick = true;
  globalThis.setTimeout(() => { suppressNextTrayClick = false; }, 0);

  const canvas = boardPanel.value?.querySelector('canvas');
  if (!canvas) {
    message.value = '棋盘尚未就绪，棋子未放置。';
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const size = Math.min(rect.width, rect.height);
  const offsetX = (rect.width - size) / 2;
  const offsetY = (rect.height - size) / 2;
  const point = hitTestBoardPoint(
    event.clientX - rect.left - offsetX,
    event.clientY - rect.top - offsetY,
    size,
    Math.max(16, size * 0.065),
  );
  if (point === null) {
    message.value = '未命中有效棋盘点，棋子未放置。';
    return;
  }
  if (tool.value !== 'place') {
    message.value = '请先切换到摆棋工具。';
    return;
  }
  selectTray(drag.color);
  if (turn.value === drag.color && tool.value === 'place') editPoint(point);
}

function onTrayPointerCancel(event: globalThis.PointerEvent): void {
  if (!activeTrayDrag || activeTrayDrag.pointerId !== event.pointerId) return;
  activeTrayDrag = null;
  removeTrayDragListeners();
}

function handleTrayClick(color: Color): void {
  if (suppressNextTrayClick) {
    suppressNextTrayClick = false;
    return;
  }
  selectTray(color);
}

const tool = ref<'place' | 'erase'>('place');
const turn = ref<Color>(1);
const autoAlternate = ref(true);
const name = ref('自定义摆局');
const fenInput = ref('');
const fenDialogOpen = ref(false);
const message = ref('红方先摆。自动交替已开启，双方待摆棋子数量差最多为 1。');
const boardCounts = computed(() => ({
  red: snapshot.value.board.filter((cell) => cell === 1).length,
  black: snapshot.value.board.filter((cell) => cell === 2).length,
}));
const totalCounts = computed(() => ({
  red: snapshot.value.inHand[1] + boardCounts.value.red,
  black: snapshot.value.inHand[2] + boardCounts.value.black,
}));
const isValid = computed(() =>
  totalCounts.value.red <= 9 &&
  totalCounts.value.black <= 9 &&
  Math.abs(snapshot.value.inHand[1] - snapshot.value.inHand[2]) <= 1,
);
const validityMessage = computed(() => {
  if (totalCounts.value.red > 9 || totalCounts.value.black > 9) {
    return '每方棋盘与棋盒合计不能超过 9 枚。';
  }
  if (Math.abs(snapshot.value.inHand[1] - snapshot.value.inHand[2]) > 1) {
    return '红黑待摆棋子数量差距不能超过 1。';
  }
  return '局面合法，可以完成摆局。';
});
const shareUrl = computed(() => {
  const pathName = globalThis.location.pathname;
  return globalThis.location.origin + pathName + '#/analysis?fen=' + encodeURIComponent(fenInput.value);
});

function updateSnapshot(mutator: (next: GameSnapshot) => void): void {
  const next = game.snapshot;
  next.board = [...next.board];
  next.inHand = [0, next.inHand[1], next.inHand[2]];
  next.captured = [0, next.captured[1], next.captured[2]];
  next.removing = false;
  next.winner = null;
  next.draw = false;
  next.repeated = false;
  next.endReason = 'none';
  next.quietPlies = 0;
  mutator(next);
  game.loadSnapshot(next);
}

function setTurn(color: Color): void {
  turn.value = color;
  tool.value = 'place';
  updateSnapshot((next) => { next.turn = color; });
}

function selectTray(color: Color): void {
  if (tool.value !== 'erase') {
    setTurn(color);
    return;
  }
  if (snapshot.value.inHand[color] <= 0) {
    message.value = '该方棋盒已经没有可擦除的棋子。';
    return;
  }
  const nextRed = snapshot.value.inHand[1] - (color === 1 ? 1 : 0);
  const nextBlack = snapshot.value.inHand[2] - (color === 2 ? 1 : 0);
  if (Math.abs(nextRed - nextBlack) > 1) {
    message.value = '擦除后双方待摆棋子数量差距不能超过 1。';
    return;
  }
  updateSnapshot((next) => {
    next.inHand[color] -= 1;
    next.captured[color] = (next.captured[color] ?? 0) + 1;
    next.turn = color;
  });
  turn.value = color;
  message.value = '已从' + (color === 1 ? '红' : '黑') + '方棋盒擦除一枚棋子。';
}

function editPoint(point: number): void {
  const current = snapshot.value.board[point] ?? 0;
  if (tool.value === 'erase') {
    if (current === 0) return;
    const nextRed = snapshot.value.inHand[1] + (current === 1 ? 1 : 0);
    const nextBlack = snapshot.value.inHand[2] + (current === 2 ? 1 : 0);
    if (Math.abs(nextRed - nextBlack) > 1) {
      message.value = '擦除后双方待摆棋子数量差距不能超过 1。';
      return;
    }
    updateSnapshot((next) => {
      next.board[point] = 0;
      next.inHand[current] += 1;
      next.turn = turn.value;
    });
    message.value = '棋子已擦除并放回对应棋盒。';
    return;
  }

  const color = turn.value;
  if (current !== 0) { message.value = '该点已有棋子，请先擦除。'; return; }
  if (snapshot.value.inHand[color] <= 0) { message.value = '该方棋盒已空。'; return; }
  const nextRed = snapshot.value.inHand[1] - (color === 1 ? 1 : 0);
  const nextBlack = snapshot.value.inHand[2] - (color === 2 ? 1 : 0);
  if (Math.abs(nextRed - nextBlack) > 1) {
    message.value = '摆放后双方待摆棋子数量差距不能超过 1。';
    return;
  }
  updateSnapshot((next) => {
    next.board[point] = color;
    next.inHand[color] -= 1;
    const nextTurn = autoAlternate.value ? (color === 1 ? 2 : 1) : color;
    turn.value = nextTurn;
    next.turn = nextTurn;
  });
  message.value = '已放置' + (color === 1 ? '红' : '黑') + '棋。' +
    (autoAlternate.value ? '已自动切换到' + (turn.value === 1 ? '红' : '黑') + '方。' : '');
}

function mirrorPointHorizontal(point: number): number {
  const [column, row] = gridOf(point);
  const targetColumn = 6 - column;
  for (let candidate = 0; candidate < 24; candidate += 1) {
    const [candidateColumn, candidateRow] = gridOf(candidate);
    if (candidateColumn === targetColumn && candidateRow === row) return candidate;
  }
  throw new Error('无法计算棋盘镜像点位。');
}

function mirrorHorizontal(): void {
  const board = Array<Cell>(24).fill(0);
  for (let point = 0; point < 24; point += 1) {
    board[mirrorPointHorizontal(point)] = snapshot.value.board[point] ?? 0;
  }
  updateSnapshot((next) => { next.board = board; });
  message.value = '已完成左右镜像。';
}

function clearBoard(): void {
  const nextRed = snapshot.value.inHand[1] + boardCounts.value.red;
  const nextBlack = snapshot.value.inHand[2] + boardCounts.value.black;
  if (Math.abs(nextRed - nextBlack) > 1) {
    message.value = '清空后待摆棋子数量差距超过 1，无法清空。';
    return;
  }
  updateSnapshot((next) => {
    next.inHand[1] = nextRed;
    next.inHand[2] = nextBlack;
    next.board = Array<Cell>(24).fill(0);
    next.turn = 1;
  });
  turn.value = 1;
  tool.value = 'place';
  message.value = '棋盘已清空，红方先摆。';
}

function loadInitial(): void {
  game.newGame();
  turn.value = 1;
  tool.value = 'place';
  autoAlternate.value = true;
  message.value = '已恢复标准空棋盘。';
}

async function savePosition(): Promise<boolean> {
  if (!isValid.value) {
    message.value = '局面不合法：每方棋子总数不能超过 9，待摆棋子差最多为 1。';
    return false;
  }
  try {
    const id = 'setup-' + Date.now().toString(36);
    await repository.save(id, name.value.trim() || '自定义摆局', game.serialize());
    message.value = '摆局已保存。';
    return true;
  } catch (error) {
    message.value = error instanceof Error ? error.message : '保存摆局失败。';
    return false;
  }
}

async function completeSetup(): Promise<void> {
  if (!isValid.value) {
    message.value = '局面不合法，请先修正棋子数量。';
    return;
  }
  if (!(await savePosition())) return;
  analysisGame.loadSnapshot(game.snapshot);
  await router.push('/analysis');
}


function handleEditorShortcut(event: globalThis.KeyboardEvent): void {
  if (globalThis.document.querySelector('dialog[open]')) return;
  if (fenDialogOpen.value) {
    if (event.key === 'Escape') {
      event.preventDefault();
      fenDialogOpen.value = false;
    }
    return;
  }
  if (shouldIgnoreWorkspaceShortcut(event)) return;
  if (event.key === 'Escape' || event.key.toLowerCase() === 'e') {
    event.preventDefault();
    cancelEditor();
  }
}

onMounted(() => {
  globalThis.document.addEventListener('keydown', handleEditorShortcut);
});
onBeforeUnmount(() => {
  globalThis.document.removeEventListener('keydown', handleEditorShortcut);
  activeTrayDrag = null;
  removeTrayDragListeners();
});

function cancelEditor(): void {
  void router.push('/analysis');
}

function openFenDialog(): void {
  fenInput.value = game.toFEN();
  fenDialogOpen.value = true;
}

function importFen(): void {
  try {
    const parsed = Game.fromFEN(fenInput.value.trim());
    game.loadSnapshot(parsed.snapshot);
    turn.value = parsed.snapshot.turn;
    tool.value = 'place';
    fenDialogOpen.value = false;
    message.value = 'FEN 局面已载入。';
  } catch (error) {
    message.value = error instanceof Error ? error.message : 'FEN 格式无效，当前棋局未改变。';
  }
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
</script>

<template>
  <div class="editor-veil">
    <section class="editor-dialog" role="dialog" aria-modal="true" aria-labelledby="editor-title">
      <header class="editor-dialog-header">
        <div>
          <p class="eyebrow">WORKSPACE / SETUP</p>
          <h1 id="editor-title">摆棋</h1>
          <p class="muted">自由编辑局面，校验棋子数量后完成并进入分析。</p>
        </div>
        <button type="button" class="icon-button" aria-label="关闭摆局" @click="cancelEditor">×</button>
      </header>

      <div class="editor-dialog-layout">
        <section ref="boardPanel" class="board-region editor-board-panel">
          <BoardCanvas
            :snapshot="snapshot"
            :selected-point="selectedPoint"
            :legal-moves="legalMoves"
            :legal-removals="legalRemovals"
            :threat-points="preferences.threatWarning ? threatPoints : []"
            :show-coordinates="preferences.coordinates"
            :piece-patterns="preferences.piecePatterns"
            @point-click="editPoint"
          />
          <p class="challenge-message" role="status">{{ message }}</p>
        </section>

        <aside class="settings-card editor-tools">
          <h2>棋子棋盒</h2>
          <div class="editor-piece-trays">
            <button type="button" style="touch-action: none; cursor: grab" :aria-pressed="turn === 1 && tool === 'place'" @pointerdown="startTrayDrag(1, $event)" @click="handleTrayClick(1)">
              <span class="editor-piece-dot red-piece"></span>
              <span>红棋</span><strong>{{ snapshot.inHand[1] }}</strong>
            </button>
            <button type="button" style="touch-action: none; cursor: grab" :aria-pressed="turn === 2 && tool === 'place'" @pointerdown="startTrayDrag(2, $event)" @click="handleTrayClick(2)">
              <span class="editor-piece-dot black-piece"></span>
              <span>黑棋</span><strong>{{ snapshot.inHand[2] }}</strong>
            </button>
          </div>
          <div class="editor-tool-row">
            <button type="button" :aria-pressed="tool === 'erase'" @click="tool = 'erase'">擦除</button>
            <button type="button" :aria-pressed="tool === 'place'" @click="tool = 'place'">摆棋</button>
          </div>
          <label class="editor-auto-alternate">
            <input v-model="autoAlternate" type="checkbox" />
            自动交替摆棋
          </label>
          <div class="editor-turn-row" role="group" aria-label="先手选择">
            <button type="button" :aria-pressed="turn === 1" @click="setTurn(1)">红先</button>
            <button type="button" :aria-pressed="turn === 2" @click="setTurn(2)">黑先</button>
          </div>
          <div class="editor-tool-row">
            <button type="button" @click="mirrorHorizontal">左右镜像</button>
            <button type="button" @click="clearBoard">清空棋盘</button>
          </div>
          <div class="editor-counts">
            <p>红方：棋盘 {{ boardCounts.red }} / 棋盒 {{ snapshot.inHand[1] }} / 合计 {{ totalCounts.red }}</p>
            <p>黑方：棋盘 {{ boardCounts.black }} / 棋盒 {{ snapshot.inHand[2] }} / 合计 {{ totalCounts.black }}</p>
            <p :class="isValid ? 'validity-good' : 'validity-warning'">{{ validityMessage }}</p>
          </div>
          <label>局面名称<input v-model="name" maxlength="60" /></label>
          <button type="button" @click="openFenDialog">FEN 导入 / 分享</button>
          <button type="button" @click="savePosition">保存摆局</button>
          <button type="button" @click="loadInitial">恢复空棋盘</button>
        </aside>
      </div>

      <footer class="editor-dialog-footer">
        <button type="button" @click="cancelEditor">取消</button>
        <button type="button" class="primary" :disabled="!isValid" @click="completeSetup">完成并进入分析</button>
      </footer>

      <div v-if="fenDialogOpen" class="fen-dialog-backdrop">
        <section class="fen-dialog" role="dialog" aria-modal="true" aria-labelledby="fen-dialog-title">
          <div class="card-heading">
            <h2 id="fen-dialog-title">FEN 导入 / 分享</h2>
            <button type="button" class="icon-button" aria-label="关闭 FEN" @click="fenDialogOpen = false">×</button>
          </div>
          <label>当前局面 FEN
            <textarea v-model="fenInput" rows="3" spellcheck="false"></textarea>
          </label>
          <label>局面分享链接
            <textarea :value="shareUrl" rows="2" readonly spellcheck="false"></textarea>
          </label>
          <div class="card-actions">
            <button type="button" @click="copyText(fenInput, 'FEN')">复制 FEN</button>
            <button type="button" @click="copyText(shareUrl, '分享链接')">复制链接</button>
            <button type="button" class="primary" @click="importFen">载入 FEN</button>
          </div>
        </section>
      </div>
    </section>
  </div>
</template>
