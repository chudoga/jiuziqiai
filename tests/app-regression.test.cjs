'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const app=read('js/app.js'),editor=read('js/features/editor.js'),settings=read('js/features/settings.js');
const research=read('js/features/research.js'),analysis=read('js/features/analysis.js');

test('puzzle AI callback checks its actual result instead of an undefined identifier',()=>{
  assert.doesNotMatch(app,/gen\s*!==\s*generation\s*\|\|\s*found\s*==\s*null/);
  assert.match(app,/if\s*\(m\s*==\s*null\)/);
});
test('editor validation restores the incoming removal phase',()=>{
  assert.match(editor,/wasRemoving\s*=\s*g\.removing/);
  assert.match(editor,/g\.removing\s*=\s*wasRemoving/);
  assert.match(editor,/wasRemoving\s*&&/);
});
test('startup preserves the user's board alignment setting',()=>{
  assert.doesNotMatch(app,/store\.set\(['"]boardAlign['"],\s*['"]center['"]\)/);
});
test('research archives and branch actions are reachable in the main menu',()=>{
  assert.match(settings,/item\(['"]研究存档['"],\s*openArchiveManager\)/);
  assert.match(settings,/item\(['"]保存研究分支['"],\s*saveResearchBranch\)/);
  assert.match(settings,/item\(['"]研究分支管理['"],\s*manageResearchBranches\)/);
});
test('complete saves persist last-move and branch-return context',()=>{
  assert.match(research,/formatVersion:4/);
  assert.match(research,/branchReturnSnapshot/);
  assert.match(research,/lastMove:board\.lastMove/);
  assert.match(research,/SessionState\.commit\(/);
});
test('AI moves and captures require game-rule acceptance before mutation continues',()=>{
  assert.match(app,/if\(!g\.tap\(m\.to\)\)/);
  assert.match(app,/if\(!g\.tap\(target\)\)/);
});
test('Multi-PV failures clear stale arrows and reset the retry key',()=>{
  assert.match(analysis,/multiKey=''/);
  assert.match(analysis,/分析失败/);
});
