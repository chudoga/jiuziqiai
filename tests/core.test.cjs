'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../js/core.js'), 'utf8');
const context = vm.createContext({ console });
vm.runInContext(source, context, { filename: 'core.js', timeout: 5000 });
const Game = vm.runInContext('Game', context);

test('FEN round-trips the initial position', () => {
  const game = new Game();
  const fen = game.toFEN();
  const restored = Game.fromFEN(fen);
  assert.equal(restored.toFEN(), fen);
  assert.equal(restored.turn, 1);
  assert.equal(restored.inHand[1], 9);
  assert.equal(restored.inHand[2], 9);
});

test('FEN rejects malformed boards and impossible reserve imbalance', () => {
  assert.throws(() => Game.fromFEN('not-a-position'), /FEN/);
  const board = '.'.repeat(24);
  assert.throws(() => Game.fromFEN(board + '_9_7_1_0_1_0_0'), /差距/);
});

test('forming a mill enters removal phase and undo restores the prior position', () => {
  const cells = Array(24).fill('.');
  cells[0] = 'r';
  cells[1] = 'r';
  cells[8] = 'b';
  const game = Game.fromFEN(cells.join('') + '_7_8_1_0_1_0_0');
  assert.equal(game.tap(2), true);
  assert.equal(game.removing, true);
  assert.equal(game.canRemove(8), true);
  assert.equal(game.undo(), true);
  assert.equal(game.removing, false);
  assert.equal(game.board[2], 0);
  assert.equal(game.board[8], 2);
});
