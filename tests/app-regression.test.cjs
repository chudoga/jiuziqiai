'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const app=read('js/app.js'),editor=read('js/features/editor.js'),settings=read('js/features/settings.js');
const research=read('js/features/research.js'),analysis=read('js/features/analysis.js');

test('puzzle AI callback does not combine a stale generation check with an undefined result name',()=>{
  assert.equal(app.includes('gen !== generation || found == null'),false);
  assert.ok(app.includes('if (found == null)'));
});
test('editor validation restores the incoming removal phase',()=>{
  assert.ok(editor.includes('wasRemoving=g.removing'));
  assert.ok(editor.includes('g.removing=wasRemoving'));
  assert.ok(editor.includes('wasRemoving&&'));
});
test('startup preserves the user board alignment setting while the explicit reset remains available',()=>{
  const reset=app.indexOf("$('layoutResetBtn').onclick");
  const write=app.indexOf("store.set('boardAlign','center')");
  assert.ok(reset>=0&&write>reset);
});
test('research archive and branch actions are reachable in the main menu',()=>{
  assert.ok(settings.includes("item('研究存档', openArchiveManager)"));
  assert.ok(settings.includes("item('保存研究分支', saveResearchBranch)"));
  assert.ok(settings.includes("item('研究分支管理', manageResearchBranches)"));
});
test('complete saves persist last-move and branch-return context',()=>{
  assert.ok(research.includes('formatVersion:4'));
  assert.ok(research.includes('branchReturnSnapshot'));
  assert.ok(research.includes('lastMove:board.lastMove'));
  assert.ok(research.includes('SessionState.commit('));
});
test('AI moves and captures require game-rule acceptance',()=>{
  assert.ok(app.includes('if(!g.tap(m.to))'));
  assert.ok(app.includes('if(!g.tap(target))'));
});
test('engine and puzzle hint failures release locks and permit another attempt',()=>{
  assert.ok(app.includes("board.locked = false;"));
  assert.ok(app.includes("hintFor = -1;"));
  assert.ok(app.includes("g.winner = 3 - g.turn;"));
  assert.ok(app.includes("引擎提示计算失败，请重试"));
});
test('Multi-PV failures clear stale cards, arrows and reset the retry key',()=>{
  assert.ok(analysis.includes("multiKey=''"));
  assert.ok(analysis.includes("$('pvList').innerHTML=''"));
  assert.ok(analysis.includes('分析失败'));
});

test('complete-save import validates branch references and board metadata before applying state',()=>{
  assert.ok(research.includes("nextLastMove=integerField(data.lastMove,-1,-1,23"));
  assert.ok(research.includes("当前棋谱定位与主线记录不匹配"));
  assert.ok(research.includes("研究主线锚点与主线记录不匹配"));
  assert.ok(research.indexOf('const restored=Game.deserialize(data.game)')<research.indexOf('stopAi();if(editorWindowOpen)toggleEditor(false)'));
});


test('home new-game action preserves engine-side selection',()=>{
  const puzzles=read('js/features/puzzles.js');
  const start=puzzles.indexOf('function askRestart');
  const body=puzzles.slice(start);
  assert.ok(body.includes("confirmBox('确定开始新局吗？',restart)"));
  assert.equal(body.includes('aiMask:0'),false);
  assert.equal(body.includes('syncMasterAiButtons();'),false);
});
test('homepage AI preference defaults to manual and never inherits a restored play-session mask',()=>{
  const start=app.indexOf('function restoreHomeAiMask()');
  const end=app.indexOf('function syncMasterAiButtons()',start);
  const restore=app.slice(start,end);
  assert.ok(restore.includes("store.get('homeAiMask',0)"));
  assert.equal(restore.includes('aiMask'),false);
  assert.ok(app.includes('homeAiMask=restoreHomeAiMask();'));
});
test('analysis workspace clears a saved puzzle mode before the home refresh',()=>{
  const marker=app.indexOf("const requestedView");
  const analysisBranch=app.slice(app.indexOf("} else {",app.indexOf("requestedView === 'puzzles'",marker)));
  assert.ok(analysisBranch.indexOf('puzzle = -1;')>=0);
  assert.ok(analysisBranch.indexOf('SessionState.commit({ puzzle: -1, gamePageActive: false });')>=0);
  assert.ok(analysisBranch.indexOf('puzzle = -1;')<analysisBranch.indexOf('refresh();'));
});
test('play back button uses one simple stroked chevron without extra decoration',()=>{
  assert.ok(settings.includes("button.id==='playBackBtn'"));
  assert.ok(settings.includes('<path d="M14.5 5.5 8 12l6.5 6.5"></path>'));
  assert.ok(settings.includes("button.removeAttribute('data-icon')"));
  const css=read('css/app.css');
  assert.ok(css.includes('stroke-linecap:round!important'));
  assert.ok(css.includes('#playGame>.play-game-header>#playBackBtn::before'));
  assert.ok(css.includes('content:none!important;display:none!important'));
});

test('service worker caches the 1.17 shell and archived legacy entry while isolating the 2.1 backup route',()=>{
  const sw=read('sw.js');
  assert.ok(sw.includes("const CACHE = 'jiuziqi-pwa-1.17.2-legacy-archive';"));
  assert.ok(sw.includes("'./js/services/app-state.js'"));
  assert.ok(sw.includes("'./archive/1.x/jiuziqi-1.16.4.html'"));
  assert.equal(sw.includes("'./jiuziqi-1.16.4.html'"),false);
  assert.ok(sw.includes('self.skipWaiting()'));
  assert.ok(sw.includes('self.clients.claim()'));
  assert.ok(sw.includes("if (path.startsWith(v2Path))"));
  assert.ok(sw.includes('status: 503'));
});

test('default homepage opens 1.17 analysis and exposes 2.1 as the backup entry',()=>{
  const index=read('index.html'),workspace=read('workspace.html');
  assert.ok(index.includes("window.location.replace('./analysis.html')"));
  assert.ok(index.includes('href="./v2/"'));
  assert.ok(workspace.includes('id="v2BackupLink"'));
});

test('1.17 unified state is loaded before compatibility services and synced from legacy session',()=>{
  const entry=read('js/entry.js'),session=read('js/services/session.js'),state=read('js/services/app-state.js');
  assert.ok(entry.indexOf("./js/services/app-state.js")<entry.indexOf("./js/services/session.js"));
  assert.ok(session.includes("AppState.dispatch('SYNC_SESSION'"));
  for(const domain of ['game','control','workspace','analysis','play','puzzle','research','engine'])
    assert.ok(state.includes(domain+':'));
});
test('new-game state action does not reset AI control selections',()=>{
  const state=read('js/services/app-state.js'),app=read('js/app.js');
  assert.ok(state.includes("case 'NEW_GAME':"));
  assert.ok(state.includes("revision: state.game.revision + 1"));
  assert.ok(app.includes("AppState.dispatch('NEW_GAME')"));
  assert.ok(app.includes("AppState.dispatch('SET_AI_MASK'"));
});

test('play options expose draw agreement without changing the four-button game toolbar',()=>{
  const app=read('js/app.js'),html=read('workspace.html');
  assert.ok(app.includes("textContent:'求和',onclick:()=>{dialog.close();offerDraw();}"));
  assert.equal((html.match(/class="play-actions"/g)||[]).length,1);
  const actions=html.slice(html.indexOf('class="play-actions"'),html.indexOf('</div></aside></div></section>'));
  assert.equal((actions.match(/<button/g)||[]).length,4);
});
test('play setup preferences persist and restore all three preference dimensions',()=>{
  const app=read('js/app.js');
  for(const key of ['playKind','playDifficulty','playColor'])assert.ok(app.includes("store.set('"+key+"'"));
  assert.ok(app.includes("store.get('playKind','ai')"));
  assert.ok(app.includes("store.get('playDifficulty',5)"));
  assert.ok(app.includes("store.get('playColor','random')"));
  assert.ok(app.includes("AppState.dispatch('SET_PLAY_SETTINGS',{kind:playKind,difficulty:playDifficulty,color:playColor})"));
});

test('puzzle page preserves the last analysis workspace and uses a separate resumable session',()=>{
 const app=read('js/app.js'),puzzles=read('js/features/puzzles.js');
 assert.ok(app.includes('if(puzzle>=0){savePuzzleSession();return;}'));
 assert.ok(app.includes("if (puzzle >= 0) { savePuzzleSession(); return; }"));
 assert.ok(puzzles.includes("store.set('puzzleSession'"));
 assert.ok(puzzles.includes('function resumePuzzleSession()'));
});
test('puzzle failure and hint usage are recorded separately from solved progress',()=>{
 const app=read('js/app.js'),puzzles=read('js/features/puzzles.js');
 assert.ok(app.includes('recordPuzzleFailure(puzzle)'));
 assert.ok(app.includes('recordPuzzleHint(puzzle)'));
 assert.ok(puzzles.includes("'puzzleWrong' + index"));
 assert.ok(puzzles.includes("'puzzleHints' + index"));
 assert.ok(puzzles.includes("(progress.hints?' · 提示 '+progress.hints+' 次':'')"));
});
test('research complete-save metadata identifies the current 1.17 version',()=>{
 const research=read('js/features/research.js');
 assert.ok(research.includes("appVersion:'1.17.0'"));
 assert.ok(research.includes('jiuziqi-1.17.0-save-'));
});
test('resuming a saved puzzle switches from the puzzle list back to the active board',()=>{
 const puzzles=read('js/features/puzzles.js');
 const resume=puzzles.slice(puzzles.indexOf('function resumePuzzleSession()'),puzzles.indexOf('function randomPuzzle()'));
 assert.ok(resume.includes("$('puzzlePage').hidden = true;"));
 assert.ok(resume.includes("$('app').hidden = false;"));
});
test('puzzle hint counts increment only after a valid engine hint is returned',()=>{
 const app=read('js/app.js'),start=app.indexOf('function hint()'),end=app.indexOf('function undo()',start);
 const hint=app.slice(start,end),valid=hint.indexOf('if (found < 0)'),record=hint.indexOf('recordPuzzleHint(puzzle)');
 assert.ok(valid>=0&&record>valid);
});

test('legacy HTML versions are archived with isolated storage and safe root asset references',()=>{
  const fullSnapshots=['1.07','1.08','1.09','1.10','1.11','1.12','1.13','1.14','1.15'];
  for(const version of fullSnapshots){
    const filename='jiuziqi-'+version+'.html';
    assert.ok(fs.existsSync(path.join(__dirname,'..','archive','1.x',filename)),filename+' is archived');
    assert.equal(fs.existsSync(path.join(__dirname,'..',filename)),false,filename+' is no longer in the root');
    const html=read('archive/1.x/'+filename);
    assert.ok(html.includes('jiuziqi.archive.'+version+'.'),'storage is isolated for '+version);
  }
  for(const version of ['1.16','1.16.3','1.16.4']){
    const html=read('archive/1.x/jiuziqi-'+version+'.html');
    assert.ok(html.includes('../../analysis.html'));
    assert.ok(html.includes('并非独立版本快照'));
    assert.equal(fs.existsSync(path.join(__dirname,'..','jiuziqi-'+version+'.html')),false);
  }
  const newer=read('archive/1.x/jiuziqi-1.13.html');
  assert.ok(newer.includes('../../icons/board-icon.svg'));
  assert.equal(newer.includes('./manifest.webmanifest'),false);
  assert.equal(newer.includes("register('./sw.js')"),false);
  const archiveIndex=read('archive/1.x/index.html');
  assert.ok(archiveIndex.includes('jiuziqi-1.15.html'));
  assert.ok(archiveIndex.includes('jiuziqi-1.16.4.html'));
});
