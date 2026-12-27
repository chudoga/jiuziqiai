import { countPieces, hasMove, legalRemovals, otherColor } from './rules';
import type { Cell, GameSnapshot, Position } from './types';
import { createInitialSnapshot } from './position';

function parseCount(value: string): number | null {
  return value === '?' ? null : Number(value);
}

export function parseFEN(fen: string): GameSnapshot {
  if (typeof fen !== 'string') throw new Error('FEN 必须是文本');

  const clean = fen.trim().replace(/^#?fen=/i, '');
  const parts = clean.split('_');
  if (parts.length !== 6 && parts.length !== 8) {
    throw new Error('FEN 字段数量错误：应为 6 项或 8 项');
  }

  const [boardText, handOne, handTwo, turnText, removingText, flyText, capturedOne, capturedTwo] = parts;
  if (!/^[rb.]{24}$/.test(boardText ?? '')) {
    throw new Error('棋盘字段必须恰好包含 24 个 r、b 或 .');
  }
  if (!/^[0-9]$/.test(handOne ?? '') || !/^[0-9]$/.test(handTwo ?? '')) {
    throw new Error('备用棋子数量必须是 0 到 9 的整数');
  }
  if (turnText !== '1' && turnText !== '2') throw new Error('行棋方字段只能是 1 或 2');
  if (removingText !== '0' && removingText !== '1') {
    throw new Error('吃子阶段字段只能是 0 或 1');
  }
  if (flyText !== '0' && flyText !== '1') throw new Error('飞子规则字段只能是 0 或 1');

  const snapshot = createInitialSnapshot();
  snapshot.board = [...(boardText ?? '')].map((cell): Cell => (cell === 'r' ? 1 : cell === 'b' ? 2 : 0));
  snapshot.inHand = [0, Number(handOne), Number(handTwo)];
  snapshot.turn = Number(turnText) as 1 | 2;
  snapshot.removing = removingText === '1';
  snapshot.flyAllowed = flyText === '1';

  for (const color of [1, 2] as const) {
    if (countPieces(snapshot.board, color) + snapshot.inHand[color] > 9) {
      throw new Error('棋子总数超过每方 9 枚的上限');
    }
  }
  if (Math.abs(snapshot.inHand[1] - snapshot.inHand[2]) > 1) {
    throw new Error('双方待摆棋子数量差距最多只能为 1');
  }

  if (parts.length === 8) {
    if (!/^(?:[0-9]|\?)$/.test(capturedOne ?? '') || !/^(?:[0-9]|\?)$/.test(capturedTwo ?? '')) {
      throw new Error('已被吃棋子数量格式错误');
    }
    snapshot.captured = [0, parseCount(capturedOne ?? '?'), parseCount(capturedTwo ?? '?')];
    for (const color of [1, 2] as const) {
      const captured = snapshot.captured[color];
      if (
        captured !== null &&
        countPieces(snapshot.board, color) + snapshot.inHand[color] + captured !== 9
      ) {
        throw new Error('棋子总数不守恒');
      }
    }
  } else {
    snapshot.captured = [
      0,
      countPieces(snapshot.board, 1) + snapshot.inHand[1] === 9 ? 0 : null,
      countPieces(snapshot.board, 2) + snapshot.inHand[2] === 9 ? 0 : null,
    ];
  }

  if (snapshot.removing && legalRemovals(snapshot).length === 0) {
    throw new Error('吃子阶段不存在合法吃子目标');
  }

  if (
    !snapshot.removing &&
    snapshot.inHand[snapshot.turn] === 0 &&
    (countPieces(snapshot.board, snapshot.turn) < 3 || !hasMove(snapshot, snapshot.turn))
  ) {
    snapshot.winner = otherColor(snapshot.turn);
    snapshot.endReason = 'no-legal-moves';
  }

  return snapshot;
}

export function serializeFEN(position: Position): string {
  const board = position.board.map((cell) => (cell === 1 ? 'r' : cell === 2 ? 'b' : '.')).join('');
  const capturedOne = position.captured[1] === null ? '?' : String(position.captured[1]);
  const capturedTwo = position.captured[2] === null ? '?' : String(position.captured[2]);

  return [
    board,
    position.inHand[1],
    position.inHand[2],
    position.turn,
    position.removing ? 1 : 0,
    position.flyAllowed ? 1 : 0,
    capturedOne,
    capturedTwo,
  ].join('_');
}
