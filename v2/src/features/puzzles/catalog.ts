export interface PuzzleDefinition {
  id: string;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  movesToWin: number;
  fen: string;
}

const source: readonly [number, number, number][] = [
  [76424, 86, 2], [2132292, 24632, 2], [32875, 5308928, 2], [10490018, 57408, 2],
  [2637868, 4227264, 3], [3162528, 8650772, 3], [2361388, 69762, 3], [2108488, 557076, 3],
  [7622656, 525329, 3], [6915, 8519716, 3], [2229888, 5832704, 4], [1122307, 14712832, 4],
  [147457, 262408, 2], [8388680, 8832, 2], [17472, 294913, 2], [10244, 648, 2],
  [8409088, 139280, 2], [7897089, 131144, 2], [3178496, 4195330, 3], [10559760, 1054728, 3],
  [1573376, 4456452, 3], [4729345, 475136, 3], [6834368, 70160, 4], [4998168, 8552576, 4],
  [8414978, 4227208, 4], [1769482, 12599328, 4], [4867208, 2097191, 4], [2130785, 1049610, 4],
  [8396312, 74016, 4], [5515408, 2097249, 4],
];

function puzzleFen(red: number, black: number): string {
  const board = Array.from({ length: 24 }, (_, point) =>
    (red & (1 << point)) !== 0 ? 'r' : (black & (1 << point)) !== 0 ? 'b' : '.',
  ).join('');
  return board + '_0_0_1_0_1';
}

export const PUZZLE_CATALOG: readonly PuzzleDefinition[] = source.map(([red, black, moves], index) => ({
  id: 'morris-' + String(index + 1).padStart(2, '0'),
  title: '第 ' + (index + 1) + ' 题',
  level: moves === 2 ? 'beginner' : moves === 3 ? 'intermediate' : 'advanced',
  movesToWin: moves,
  fen: puzzleFen(red, black),
}));
