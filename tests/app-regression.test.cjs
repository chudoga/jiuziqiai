'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const app = fs.readFileSync(path.join(__dirname, '../js/app.js'), 'utf8');
const editor = fs.readFileSync(path.join(__dirname, '../js/features/editor.js'), 'utf8');

test('puzzle AI callback checks its actual result instead of an undefined identifier', () => {
  assert.doesNotMatch(app, /gen\s*!==\s*generation\s*\|\|\s*found\s*==\s*null/);
  assert.match(app, /if\s*\(m\s*==\s*null\)/);
});

test('editor validation preserves the incoming removal phase before resetting transient state', () => {
  assert.match(editor, /wasRemoving\s*=\s*g\.removing/);
  assert.match(editor, /if\(wasRemoving\s*&&/);
});
