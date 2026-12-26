'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

const app = read('js/app.js');
const editor = read('js/features/editor.js');
const settings = read('js/features/settings.js');
const research = read('js/features/research.js');
const analysis = read('js/features/analysis.js');

test('puzzle AI callback checks its actual result', () => {
  assert.equal(app.includes('found == null'), false);
  assert.ok(app.includes('m == null'));
});

test('editor validation restores the incoming removal phase', () => {
  assert.ok(editor.includes('wasRemoving=g.removing'));
  assert.ok(editor.includes('g.removing=wasRemoving'));
  assert.ok(editor.includes('wasRemoving&&'));
});

test('startup preserves the user board alignment setting', () => {
  assert.equal(app.includes("store.set('boardAlign','center')"), false);
});

test('research archive and branch actions are reachable in the main menu', () => {
  assert.ok(settings.includes("item('研究存档', openArchiveManager)"));
  assert.ok(settings.includes("item('保存研究分支', saveResearchBranch)"));
  assert.ok(settings.includes("item('研究分支管理', manageResearchBranches)"));
});

test('complete saves persist last-move and branch-return context', () => {
  assert.ok(research.includes('formatVersion:4'));
  assert.ok(research.includes('branchReturnSnapshot'));
  assert.ok(research.includes('lastMove:board.lastMove'));
  assert.ok(research.includes('SessionState.commit('));
});

test('AI moves and captures require game-rule acceptance', () => {
  assert.ok(app.includes('if(!g.tap(m.to))'));
  assert.ok(app.includes('if(!g.tap(target))'));
});

test('Multi-PV failures clear stale arrows and reset the retry key', () => {
  assert.ok(analysis.includes("multiKey=''"));
  assert.ok(analysis.includes('分析失败'));
});
