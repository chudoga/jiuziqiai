<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { gridOf } from '../domain/notation';
import type { Cell, GameSnapshot, MoveOption } from '../domain/types';
import { MILLS } from '../domain/rules';
import { boardLineSegments, boardPointPosition, hitTestBoardPoint } from './geometry';

export interface BoardArrow {
  from: number;
  to: number;
  remove?: number;
  score?: number;
}

const props = withDefaults(
  defineProps<{
    snapshot: GameSnapshot;
    flipped?: boolean;
    selectedPoint?: number | null;
    lastMovePoint?: number | null;
    previewMove?: BoardArrow | null;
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
    previewMove: null,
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
  rank: number,
): void {
  const start = boardPointPosition(from, size, 0.09, props.flipped);
  const end = boardPointPosition(to, size, 0.09, props.flipped);
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  const cellSize = size * 0.82 / 6;
  const styles = [
    { color: 'rgba(142, 36, 170, 0.90)', width: 10 },
    { color: 'rgba(0, 137, 123, 0.72)', width: 14 },
    { color: 'rgba(117, 117, 117, 0.62)', width: 16 },
  ];
  const style = styles[Math.min(rank, styles.length - 1)]!;
  const head = cellSize * 0.28;

  context.save();
  context.strokeStyle = style.color;
  context.fillStyle = style.color;
  context.lineWidth = Math.max(2, cellSize / style.width);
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

  // Board spacing is 82% of the canvas across six intervals, matching 1.17.
  const cellSize = size * 0.82 / 6;
  const radius = cellSize * 0.35;
  const ring = (position: { x: number; y: number }, factor: number, color: string, width: number) => {
    context.beginPath();
    context.arc(position.x, position.y, cellSize * factor, 0, Math.PI * 2);
    context.strokeStyle = color;
    context.lineWidth = Math.max(2, cellSize / width);
    context.stroke();
  };
  const legalTargets = new Set(props.legalMoves.map((move) => move.to));
  const removableTargets = new Set(props.legalRemovals);
  const threats = new Set(props.threatPoints);

  props.arrows.forEach((arrow, rank) => drawArrow(context, arrow.from, arrow.to, size, rank));

  for (const mill of activeMills.value) {
    const start = boardPointPosition(mill[0], size, 0.09, props.flipped);
    const end = boardPointPosition(mill[2], size, 0.09, props.flipped);
    context.save();
    context.strokeStyle = '#FFC107';
    context.lineWidth = Math.max(4, cellSize / 4);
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
      ring(position, 0.26, 'rgba(211, 47, 47, 0.55)', 15);
    }

    if (props.snapshot.board[point] === 0) {
      context.beginPath();
      context.arc(position.x, position.y, Math.max(2.5, cellSize * 0.1), 0, Math.PI * 2);
      context.fillStyle = '#896a43';
      context.fill();
    } else {
      drawPiece(context, props.snapshot.board[point]!, position.x, position.y, radius);
    }

    // Interactive rings are painted after pieces, matching the 1.17 canvas
    // stacking order so recent-move, capture and selection states remain visible.
    if (props.lastMovePoint === point && props.snapshot.board[point] !== 0) {
      ring(position, 0.11, '#FFEB3B', 13);
    }
    if (removableTargets.has(point)) ring(position, 0.43, '#FF5252', 11);
    else if (props.selectedPoint === point) ring(position, 0.43, '#FF8F00', 11);
    else if (legalTargets.has(point) && props.snapshot.board[point] === 0) {
      ring(position, 0.28, '#2E7D32', 12);
    }
    if (isFocused.value && focusedPoint.value === point) ring(position, 0.35, '#f8f1df', 12);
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

  // Hovering an engine candidate previews its immediate move on the board:
  // purple source ring, translucent destination piece and optional red capture ring.
  const previewMove = props.previewMove;
  if (previewMove) {
    if (previewMove.from >= 0) {
      const from = boardPointPosition(previewMove.from, size, 0.09, props.flipped);
      ring(from, 0.45, '#8E24AA', 10);
    }
    if (previewMove.to >= 0) {
      const to = boardPointPosition(previewMove.to, size, 0.09, props.flipped);
      context.save();
      context.globalAlpha = 0.58;
      drawPiece(context, props.snapshot.turn, to.x, to.y, radius);
      context.restore();
    }
    if (previewMove.remove !== undefined && previewMove.remove >= 0) {
      const remove = boardPointPosition(previewMove.remove, size, 0.09, props.flipped);
      ring(remove, 0.46, '#D32F2F', 9);
    }
  }

}

function onPointerMove(event: globalThis.MouseEvent): void {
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

function onPointerDown(event: PointerEvent): void {
  if (props.disabled || event.button !== 0) return;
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
  if (point === null) return;
  focusedPoint.value = point;
  element.focus();
  emit('pointClick', point);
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
    props.previewMove,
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
      :data-preview-from="previewMove?.from ?? -1"
      :data-preview-to="previewMove?.to ?? -1"
      :data-preview-remove="previewMove?.remove ?? -1"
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
  touch-action: manipulation;
}

.board-canvas {
  display: block;
  width: 100%;
  height: 100%;
  outline: none;
  touch-action: manipulation;
}

.board-canvas:focus-visible {
  outline: 3px solid #d6b36a;
  outline-offset: -4px;
}
</style>
