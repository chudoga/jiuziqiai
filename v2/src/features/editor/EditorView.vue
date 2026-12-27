<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import BoardCanvas from '../../board/BoardCanvas.vue';
import { Game } from '../../domain/game';
import type { Color, GameSnapshot } from '../../domain/types';
import { GameRepository } from '../../storage/repositories';
import { useStorageDatabase } from '../../storage/injection';
import { useGameBoardInteraction } from '../../board/useGameBoardInteraction';
import { useUiPreferences } from '../../services/uiPreferences';

const router = useRouter();
const repository = new GameRepository(useStorageDatabase());
const { game, snapshot, selectedPoint, legalMoves, legalRemovals, threatPoints } = useGameBoardInteraction('editor');
const { preferences } = useUiPreferences();
const tool = ref<'red' | 'black' | 'erase'>('red');
const turn = ref<Color>(1);
const name = ref('自定义摆局');
const fenInput = ref('');
const message = ref('红方先摆。双方棋盒数量差最多为 1。');
const boardCounts = computed(() => ({
  red: snapshot.value.board.filter((cell) => cell === 1).length,
  black: snapshot.value.board.filter((cell) => cell === 2).length,
}));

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
function editPoint(point: number): void {
  const current = snapshot.value.board[point] ?? 0;
  if (tool.value === 'erase') {
    if (current === 0) return;
    const nextHand = snapshot.value.inHand[current] + 1;
    const red = current === 1 ? nextHand : snapshot.value.inHand[1];
    const black = current === 2 ? nextHand : snapshot.value.inHand[2];
    if (Math.abs(red - black) > 1) {
      message.value = '擦除后双方待摆棋子数量差距不能超过 1。';
      return;
    }
    updateSnapshot((next) => {
      next.board[point] = 0;
      next.inHand[current] += 1;
      next.turn = turn.value;
    });
    return;
  }
  const color: Color = tool.value === 'red' ? 1 : 2;
  if (current !== 0) { message.value = '该点已有棋子，请先擦除。'; return; }
  if (snapshot.value.inHand[color] <= 0) { message.value = '该方棋盒已空。'; return; }
  const nextRed = snapshot.value.inHand[1] - (color === 1 ? 1 : 0);
  const nextBlack = snapshot.value.inHand[2] - (color === 2 ? 1 : 0);
  if (Math.abs(nextRed - nextBlack) > 1) { message.value = '摆放后双方待摆棋子数量差距不能超过 1。'; return; }
  updateSnapshot((next) => {
    next.board[point] = color;
    next.inHand[color] -= 1;
    next.turn = turn.value;
  });
  message.value = '已放置' + (color === 1 ? '红' : '黑') + '棋。';
}
function setTurn(color: Color): void {
  turn.value = color;
  updateSnapshot((next) => { next.turn = color; });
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
    next.board = Array(24).fill(0);
    next.turn = 1;
    turn.value = 1;
  });
  tool.value = 'red';
  message.value = '棋盘已清空。';
}
function isValid(): boolean {
  return snapshot.value.inHand[1] + boardCounts.value.red === 9 &&
    snapshot.value.inHand[2] + boardCounts.value.black === 9 &&
    Math.abs(snapshot.value.inHand[1] - snapshot.value.inHand[2]) <= 1;
}
async function savePosition(): Promise<void> {
  if (!isValid()) { message.value = '局面不合法：棋盘与棋盒合计必须各为 9 枚，待摆差最多为 1。'; return; }
  try {
    const id = 'setup-' + Date.now().toString(36);
    await repository.save(id, name.value.trim() || '自定义摆局', game.serialize());
    message.value = '摆局已保存到 2.0 数据库。';
  } catch (error) {
    message.value = error instanceof Error ? error.message : '保存摆局失败。';
  }
}
function loadInitial(): void {
  game.newGame();
  turn.value = 1;
  tool.value = 'red';
  message.value = '已恢复空棋盘。';
}
function exportFen(): void {
  fenInput.value = game.toFEN();
}
function importFen(): void {
  try {
    game.loadSnapshot(Game.fromFEN(fenInput.value).snapshot);
    turn.value = snapshot.value.turn;
    message.value = 'FEN 局面已载入。';
  } catch (error) {
    message.value = error instanceof Error ? error.message : 'FEN 格式无效。';
  }
}
function openAnalysis(): void {
  if (!isValid()) { message.value = '请先修正棋子数量。'; return; }
  router.push('/analysis');
}
</script>

<template>
  <section class="workspace-page feature-page">
    <div class="page-heading">
      <div><p class="eyebrow">WORKSPACE / EDITOR</p><h1>摆局研究模式</h1>
        <p class="muted">自由摆放红黑棋子，支持擦除、选择先手、FEN 导入导出和保存。</p></div>
      <span class="state-chip">红 {{ boardCounts.red }} / 黑 {{ boardCounts.black }}</span>
    </div>
    <div class="editor-layout">
      <section class="board-region">
        <BoardCanvas :snapshot="snapshot" :selected-point="selectedPoint" :legal-moves="legalMoves"
          :legal-removals="legalRemovals" :threat-points="preferences.threatWarning ? threatPoints : []"
          :show-coordinates="preferences.coordinates" @point-click="editPoint" />
        <p class="challenge-message" role="status">{{ message }}</p>
      </section>
      <aside class="settings-card editor-tools">
        <label>棋子工具
          <select v-model="tool"><option value="red">红棋</option><option value="black">黑棋</option><option value="erase">擦除</option></select>
        </label>
        <div class="card-actions">
          <button type="button" :aria-pressed="turn === 1" @click="setTurn(1)">红先</button>
          <button type="button" :aria-pressed="turn === 2" @click="setTurn(2)">黑先</button>
          <button type="button" @click="clearBoard">清空</button>
        </div>
        <p>红方棋盒：{{ snapshot.inHand[1] }} 枚</p>
        <p>黑方棋盒：{{ snapshot.inHand[2] }} 枚</p>
        <label>局面名称<input v-model="name" maxlength="60" /></label>
        <div class="card-actions">
          <button type="button" @click="savePosition">保存摆局</button>
          <button type="button" @click="loadInitial">重置</button>
          <button type="button" @click="openAnalysis" :disabled="!isValid()">进入分析</button>
        </div>
        <label>FEN<input v-model="fenInput" placeholder="粘贴 FEN 字符串" /></label>
        <div class="card-actions">
          <button type="button" @click="exportFen">导出当前 FEN</button>
          <button type="button" @click="importFen">载入 FEN</button>
        </div>
      </aside>
    </div>
  </section>
</template>
