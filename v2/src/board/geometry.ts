import { gridOf } from '../domain/notation';

export interface BoardPointPosition {
  x: number;
  y: number;
}

export function boardPointPosition(
  point: number,
  size: number,
  margin = 0.09,
  flipped = false,
): BoardPointPosition {
  if (!Number.isFinite(size) || size <= 0) throw new RangeError('Board size must be positive');
  if (!Number.isFinite(margin) || margin < 0 || margin >= 0.5) {
    throw new RangeError('Board margin must be between 0 and 0.5');
  }
  const [column, row] = gridOf(point);
  const usable = size * (1 - margin * 2);
  const step = usable / 6;
  const x = size * margin + column * step;
  const y = size * margin + row * step;
  return flipped ? { x: size - x, y: size - y } : { x, y };
}

export function hitTestBoardPoint(
  x: number,
  y: number,
  size: number,
  tolerance: number,
  flipped = false,
  margin = 0.09,
): number | null {
  if (![x, y, size, tolerance].every(Number.isFinite) || size <= 0 || tolerance < 0) {
    return null;
  }

  let nearest: number | null = null;
  let nearestDistance = Number.POSITIVE_INFINITY;
  for (let point = 0; point < 24; point += 1) {
    const position = boardPointPosition(point, size, margin, flipped);
    const distance = Math.hypot(position.x - x, position.y - y);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = point;
    }
  }
  return nearestDistance <= tolerance ? nearest : null;
}

export function boardLineSegments(): readonly (readonly [number, number, number, number])[] {
  return [
    [0, 0, 6, 0],
    [6, 0, 6, 6],
    [6, 6, 0, 6],
    [0, 6, 0, 0],
    [1, 1, 5, 1],
    [5, 1, 5, 5],
    [5, 5, 1, 5],
    [1, 5, 1, 1],
    [2, 2, 4, 2],
    [4, 2, 4, 4],
    [4, 4, 2, 4],
    [2, 4, 2, 2],
    [3, 0, 3, 2],
    [6, 3, 4, 3],
    [3, 6, 3, 4],
    [0, 3, 2, 3],
  ];
}
