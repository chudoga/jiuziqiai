<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { gridOf } from '../domain/notation';
import type { Cell, GameSnapshot, MoveOption } from '../domain/types';
import { MILLS } from '../domain/rules';
import { boardLineSegments, boardPointPosition, hitTestBoardPoint } from './geometry';

export interface BoardArrow {
  from: number;
  to: number;
  score?: number;
}

const props = withDefaults(
  defineProps<{
    snapshot: GameSnapshot;
    flipped?: boolean;
    selectedPoint?: number | null;
    lastMovePoint?: number | null;
    legalMoves?: MoveOption[];
    legalRemovals?: number[];
    threatPoints?: number[];
    arrows?: BoardArrow[];
    disabled?: boolean;
    interactive?: boolean;
    ariaLabel?: string;
    showCoordinates?: boolean;
    piecePatterns?: boolean;
  }>(),
  {
    flipped: false,
    selectedPoint: null,
    lastMovePoint: null,
    legalMoves: () => [],
    legalRemovals: () => [],
    threatPoints: () => [],
    arrows: () => [],
    disabled: false,
    interactive: true,
    ariaLabel: '九子棋棋盘，使用方向键选择交叉点，按回车确认',
    showCoordinates: false,
    piecePatterns: true,
  },
);

const emit = defineEmits<{
  pointClick: [point: number];
}>();

const canvas = ref<HTMLCanvasElement | null>(null);
const focusedPoint = ref(0);
const hoveredPoint = ref(-1);
const activeMills = computed(() =>
  props.snapshot.removing
    ? MILLS.filter((mill) =>
        (props.lastMovePoint === null || mill.includes(props.lastMovePoint)) &&
        mill.every((point) => props.snapshot.board[point] === props.snapshot.turn),
      )
    : [],
);
const isFocused = ref(false);
let resizeObserver: ResizeObserver | null = null;
let fallbackResize: (() => void) | null = null;

function gridPosition(column: number, row: number, size: number): { x: number; y: number } {
  const margin = size * 0.09;
  const step = (size - margin * 2) / 6;
  const x = margin + column * step;
  const y = margin + row * step;
  return props.flipped ? { x: size - x, y: size - y } : { x, y };
}

function drawArrow(
  context: CanvasRenderingContext2D,
  from: number,
  to: number,
  size: number,
): void {
  const start = boardPointPosition(from, size, 0.09, props.flipped);
  const end = boardPointPosition(to, size, 0.09, props.flipped);
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  const head = Math.max(8, size * 0.022);

  context.save();
  context.strokeStyle = '#bd8c3f';
  context.fillStyle = '#bd8c3f';
  context.lineWidth = Math.max(2, size * 0.006);
  context.globalAlpha = 0.88;
  context.beginPath();
  context.moveTo(start.x, start.y);
  context.lineTo(end.x, end.y);
  context.stroke();
  context.beginPath();
  context.moveTo(end.x, end.y);
  context.lineTo(
    end.x - head * Math.cos(angle - Math.PI / 6),
    end.y - head * Math.sin(angle - Math.PI / 6),
  );
  context.lineTo(
    end.x - head * Math.cos(angle + Math.PI / 6),
    end.y - head * Math.sin(angle + Math.PI / 6),
  );
  context.closePath();
  context.fill();
  context.restore();
}

function drawPiece(
  context: CanvasRenderingContext2D,
  color: Cell,
  x: number,
  y: number,
  radius: number,
): void {
  if (color === 0) return;
  const red = color === 1;
  const gradient = context.createRadialGradient(
    x - radius * 0.35,
    y - radius * 0.38,
    radius * 0.08,
    x,
    y,
    radius,
  );
  if (red) {
    gradient.addColorStop(0, '#ff9a83');
    gradient.addColorStop(0.5, '#c94c43');
    gradient.addColorStop(1, '#762d2b');
  } else {
    gradient.addColorStop(0, '#7d8994');
    gradient.addColorStop(0.45, '#303b47');
    gradient.addColorStop(1, '#111820');
  }

  context.save();
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fillStyle = gradient;
  context.fill();
  context.lineWidth = Math.max(1.5, radius * 0.13);
  context.strokeStyle = red ? '#692b29' : '#080d12';
  context.stroke();
  context.beginPath();
  context.arc(x - radius * 0.28, y - radius * 0.3, radius * 0.2, 0, Math.PI * 2);
  context.fillStyle = 'rgb(255 255 255 / 22%)';
  context.fill();
  if (props.piecePatterns) {
    context.save();
    context.globalAlpha = 0.72;
    context.strokeStyle = red ? '#fff0d9' : '#d9e1e8';
    context.fillStyle = red ? '#fff0d9' : '#d9e1e8';
    context.lineWidth = Math.max(1.5, radius * 0.12);
    if (red) {
      context.beginPath();
      context.moveTo(x, y - radius * 0.43);
      context.lineTo(x - radius * 0.38, y + radius * 0.28);
      context.lineTo(x + radius * 0.38, y + radius * 0.28);
      context.closePath();
      context.stroke();
    } else {
      const side = radius * 0.54;
      context.strokeRect(x - side / 2, y - side / 2, side, side);
    }
    context.restore();
  }
  context.restore();
}

function draw(): void {
  const element = canvas.value;
  if (!element) return;
  const rect = element.getBoundingClientRect();
  const size = Math.floor(Math.min(rect.width, rect.height));
  if (size <= 0) return;

  const ratio = Math.max(1, window.devicePixelRatio || 1);
  const pixelSize = Math.round(size * ratio);
  if (element.width !== pixelSize || element.height !== pixelSize) {
    element.width = pixelSize;
    element.height = pixelSize;
  }

  const context = element.getContext('2d');
  if (!context) return;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, size, size);

  const background = context.createLinearGradient(0, 0, size, size);
  background.addColorStop(0, '#f0dfbd');
  background.addColorStop(1, '#d9bd8e');
  context.fillStyle = background;
  context.fillRect(0, 0, size, size);

  const lineWidth = Math.max(2, size * 0.006);
  context.strokeStyle = '#8c693b';
  context.lineWidth = lineWidth;
  context.lineCap = 'round';
  context.lineJoin = 'round';

  for (const [x1, y1, x2, y2] of boardLineSegments()) {
    const start = gridPosition(x1, y1, size);
    const end = gridPosition(x2, y2, size);
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
  }

  if (props.showCoordinates) {
    context.fillStyle = '#6f583a';
    context.font = String(Math.max(9, size * 0.022)) + 'px sans-serif';
    context.textAlign = 'center';
    for (let point = 0; point < 24; point += 1) {
      const [column, row] = gridOf(point);
      const position = boardPointPosition(point, size, 0.09, props.flipped);
      context.fillText(
        String.fromCharCode(97 + column) + (7 - row),
        position.x,
        position.y - size * 0.035,
      );
    }
  }

  const radius = Math.max(8, size * 0.027);
  const legalTargets = new Set(props.legalMoves.map((move) => move.to));
  const removableTargets = new Set(props.legalRemovals);
  const threats = new Set(props.threatPoints);

  for (const arrow of props.arrows) drawArrow(context, arrow.from, arrow.to, size);

  for (const mill of activeMills.value) {
    const start = boardPointPosition(mill[0], size, 0.09, props.flipped);
    const end = boardPointPosition(mill[2], size, 0.09, props.flipped);
    context.save();
    context.strokeStyle = '#FFC107';
    context.lineWidth = Math.max(4, size * 0.014);
    context.globalAlpha = 0.92;
    context.beginPath();
    context.moveTo(start.x, start.y);
    context.lineTo(end.x, end.y);
    context.stroke();
    context.restore();
  }

  for (let point = 0; point < 24; point += 1) {
    const position = boardPointPosition(point, size, 0.09, props.flipped);

    if (threats.has(point)) {
      context.beginPath();
      context.arc(position.x, position.y, radius * 1.55, 0, Math.PI * 2);
      context.strokeStyle = '#D32F2F';
      context.lineWidth = Math.max(2, size * 0.006);
      context.stroke();
    }

    if (removableTargets.has(point)) {
      context.beginPath();
      context.arc(position.x, position.y, radius * 1.75, 0, Math.PI * 2);
      context.strokeStyle = '#d84e48';
      context.lineWidth = Math.max(2, size * 0.007);
      context.stroke();
    }

    if (legalTargets.has(point) && props.snapshot.board[point] === 0) {
      context.beginPath();
      context.arc(position.x, position.y, radius * 0.42, 0, Math.PI * 2);
      context.fillStyle = 'rgb(55 119 83 / 80%)';
      context.fill();
    }

    if (props.selectedPoint === point || (isFocused.value && focusedPoint.value === point)) {
      context.beginPath();
      context.arc(
        position.x,
        position.y,
        radius * (props.selectedPoint === point ? 1.55 : 1.35),
        0,
        Math.PI * 2,
      );
      context.strokeStyle = props.selectedPoint === point ? '#d84e48' : '#f8f1df';
      context.lineWidth = Math.max(2, size * 0.006);
      context.stroke();
    }

    if (props.lastMovePoint === point && props.snapshot.board[point] !== 0) {
      context.beginPath();
      context.arc(position.x, position.y, radius * 1.18, 0, Math.PI * 2);
      context.strokeStyle = '#FFEB3B';
      context.lineWidth = Math.max(2, size * 0.008);
      context.stroke();
    }

    if (props.snapshot.board[point] === 0) {
      context.beginPath();
      context.arc(position.x, position.y, Math.max(2.5, size * 0.008), 0, Math.PI * 2);
      context.fillStyle = '#896a43';
      context.fill();
    } else {
      drawPiece(context, props.snapshot.board[point]!, position.x, position.y, radius);
    }
  }

  if (
    props.interactive &&
    !props.disabled &&
    !props.snapshot.removing &&
    hoveredPoint.value >= 0 &&
    props.snapshot.board[hoveredPoint.value] === 0 &&
    (props.snapshot.inHand[props.snapshot.turn] > 0 || legalTargets.has(hoveredPoint.value))
  ) {
    const preview = boardPointPosition(hoveredPoint.value, size, 0.09, props.flipped);
    context.save();
    context.globalAlpha = 0.36;
    drawPiece(context, props.snapshot.turn, preview.x, preview.y, radius);
    context.restore();
  }

}

function onPointerMove(event: globalThis.MouseEvent): void {
  if (activePointer && 'pointerId' in event && event.pointerId === activePointer.id) {
    const distance = Math.hypot(event.clientX - activePointer.startX, event.clientY - activePointer.startY);
    if (distance >= 8) activePointer.dragging = true;
    if (activePointer.dragging) {
      event.preventDefault();
      if (canvas.value) canvas.value.style.cursor = 'grabbing';
    }
  }
  if (!props.interactive || props.disabled) {
    if (hoveredPoint.value !== -1) {
      hoveredPoint.value = -1;
      draw();
    }
    return;
  }
  const element = canvas.value;
  if (!element) return;
  const rect = element.getBoundingClientRect();
  const size = Math.min(rect.width, rect.height);
  const offsetX = (rect.width - size) / 2;
  const offsetY = (rect.height - size) / 2;
  const point = hitTestBoardPoint(
    event.clientX - rect.left - offsetX,
    event.clientY - rect.top - offsetY,
    size,
    Math.max(16, size * 0.065),
    props.flipped,
  );
  const next = point ?? -1;
  if (next !== hoveredPoint.value) {
    hoveredPoint.value = next;
    element.style.cursor = next >= 0 ? 'pointer' : 'default';
    draw();
  }
}

function onPointerLeave(): void {
  if (hoveredPoint.value === -1) return;
  hoveredPoint.value = -1;
  if (canvas.value) canvas.value.style.cursor = 'default';
  draw();
}

interface ActivePointer {
  id: number;
  source: number;
  startX: number;
  startY: number;
  dragging: boolean;
}
let activePointer: ActivePointer | null = null;

function pointerPoint(event: PointerEvent): number | null {
  const element = canvas.value;
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  const size = Math.min(rect.width, rect.height);
  const offsetX = (rect.width - size) / 2;
  const offsetY = (rect.height - size) / 2;
  return hitTestBoardPoint(
    event.clientX - rect.left - offsetX,
    event.clientY - rect.top - offsetY,
    size,
    Math.max(16, size * 0.065),
    props.flipped,
  );
}

function onPointerDown(event: PointerEvent): void {
  if (!props.interactive || props.disabled || event.button !== 0 || activePointer) return;
  const element = canvas.value;
  if (!element) return;
  const point = pointerPoint(event);
  if (point === null) return;
  focusedPoint.value = point;
  element.focus();
  emit('pointClick', point);

  // In the moving phase, selecting one of the current player's pieces also
  // arms drag-to-move. Placement and removal remain ordinary point taps.
  if (!props.snapshot.removing &&
      props.snapshot.inHand[props.snapshot.turn] === 0 &&
      props.snapshot.board[point] === props.snapshot.turn) {
    activePointer = {
      id: event.pointerId,
      source: point,
      startX: event.clientX,
      startY: event.clientY,
      dragging: false,
    };
    element.setPointerCapture(event.pointerId);
  }
  draw();
}

function onPointerUp(event: PointerEvent): void {
  const active = activePointer;
  const element = canvas.value;
  if (!active || active.id !== event.pointerId) return;
  activePointer = null;
  if (active.dragging) {
    const target = pointerPoint(event);
    if (target !== null && target !== active.source) {
      emit('pointClick', target);
    }
  }
  if (element?.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
  draw();
}

function onPointerCancel(event: PointerEvent): void {
  if (!activePointer || activePointer.id !== event.pointerId) return;
  const element = canvas.value;
  activePointer = null;
  if (element?.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
  draw();
}

function moveFocus(dx: number, dy: number): void {
  const current = boardPointPosition(focusedPoint.value, 100, 0.09, props.flipped);
  let bestPoint = focusedPoint.value;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let point = 0; point < 24; point += 1) {
    if (point === focusedPoint.value) continue;
    const candidate = boardPointPosition(point, 100, 0.09, props.flipped);
    const vx = candidate.x - current.x;
    const vy = candidate.y - current.y;
    if (vx * dx + vy * dy <= 1) continue;
    const primary = dx !== 0 ? Math.abs(vx) : Math.abs(vy);
    const secondary = dx !== 0 ? Math.abs(vy) : Math.abs(vx);
    const score = primary + secondary * 2.5;
    if (score < bestScore) {
      bestScore = score;
      bestPoint = point;
    }
  }
  focusedPoint.value = bestPoint;
  draw();
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.key === 'ArrowLeft') moveFocus(-1, 0);
  else if (event.key === 'ArrowRight') moveFocus(1, 0);
  else if (event.key === 'ArrowUp') moveFocus(0, -1);
  else if (event.key === 'ArrowDown') moveFocus(0, 1);
  else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    if (!props.disabled) emit('pointClick', focusedPoint.value);
  } else return;
  event.preventDefault();
}

onMounted(() => {
  if (typeof ResizeObserver !== 'undefined' && canvas.value) {
    resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(canvas.value);
  } else {
    fallbackResize = draw;
    window.addEventListener('resize', fallbackResize);
  }
  canvas.value?.addEventListener('pointermove', onPointerMove);
  canvas.value?.addEventListener('mousemove', onPointerMove);
  canvas.value?.addEventListener('pointerleave', onPointerLeave);
  canvas.value?.addEventListener('mouseleave', onPointerLeave);
  draw();
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  if (fallbackResize) window.removeEventListener('resize', fallbackResize);
  canvas.value?.removeEventListener('pointermove', onPointerMove);
  canvas.value?.removeEventListener('mousemove', onPointerMove);
  canvas.value?.removeEventListener('pointerleave', onPointerLeave);
  canvas.value?.removeEventListener('mouseleave', onPointerLeave);
});

watch(
  () => [
    props.snapshot,
    props.flipped,
    props.selectedPoint,
    props.lastMovePoint,
    props.legalMoves,
    props.legalRemovals,
    props.threatPoints,
    props.arrows,
    props.showCoordinates,
    props.piecePatterns,
    focusedPoint.value,
    hoveredPoint.value,
    isFocused.value,
  ],
  draw,
  { deep: true },
);
</script>

<template>
  <div class="board-canvas-wrap">
    <canvas
      ref="canvas"
      class="board-canvas"
      :data-flipped="flipped"
      :data-arrow-count="arrows.length"
      :data-piece-count="snapshot.board.filter((cell) => cell !== 0).length"
      :data-last-move="lastMovePoint ?? -1"
      :data-removing="snapshot.removing"
      :data-selected-point="selectedPoint ?? -1"
      :data-legal-targets="legalMoves.map((move) => move.to).join(',')"
      :data-legal-removals="legalRemovals.join(',')"
      :data-threat-points="threatPoints.join(',')"
      :data-hovered-point="hoveredPoint"
      :data-active-mills="activeMills.map((mill) => mill.join('-')).join(',')"
      :role="interactive ? 'grid' : 'img'"
      :tabindex="interactive ? 0 : -1"
      :aria-label="ariaLabel"
      :aria-disabled="interactive ? disabled : undefined"
      @pointerdown="onPointerDown"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
      @keydown="onKeyDown"
      @focus="isFocused = true"
      @blur="isFocused = false"
    />
  </div>
</template>

<style scoped>
.board-canvas-wrap {
  width: 100%;
  min-width: 0;
  aspect-ratio: 1;
  overflow: hidden;
  border: 1px solid #a78a5e;
  border-radius: 14px;
  background: #e7d3ad;
  box-shadow: 0 10px 28px rgb(0 0 0 / 18%);
  touch-action: none;
}

.board-canvas {
  display: block;
  width: 100%;
  height: 100%;
  outline: none;
  touch-action: none;
}

.board-canvas:focus-visible {
  outline: 3px solid #d6b36a;
  outline-offset: -4px;
}
</style>
