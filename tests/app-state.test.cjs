'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/services/app-state.js'),'utf8');
function create(){const c=vm.createContext({console});vm.runInContext(source+';this.state=AppState;',c);return c.state;}
test('AppState exposes the complete 1.17 domain model with safe defaults',()=>{
 const s=create().getState();
 assert.deepEqual(JSON.parse(JSON.stringify(Object.keys(s))),['game','control','workspace','analysis','play','puzzle','research','engine']);
 assert.equal(s.control.aiMask,0);assert.equal(s.analysis.enabled,false);assert.equal(s.analysis.live,false);
 assert.equal(s.workspace.page,'analysis');assert.equal(s.play.difficulty,5);
});
test('AI control mask is normalized and derives a single effective AI side',()=>{
 const state=create();
 state.dispatch('SET_AI_MASK',{mask:3});let s=state.getState();
 assert.equal(s.control.aiMask,3);assert.equal(s.control.aiSide,0);
 state.dispatch('SET_AI_MASK',{mask:2});s=state.getState();
 assert.equal(s.control.aiMask,2);assert.equal(s.control.aiSide,2);
 state.dispatch('SET_AI_MASK',{mask:99});s=state.getState();
 assert.equal(s.control.aiMask,3);
});
test('NEW_GAME advances game revision without changing AI control selections',()=>{
 const state=create();state.dispatch('SET_AI_MASK',{mask:1});
 state.dispatch('NEW_GAME');const s=state.getState();
 assert.equal(s.game.revision,1);assert.equal(s.control.aiMask,1);assert.equal(s.control.aiSide,1);
});
test('domain hydration preserves unrelated settings and normalizes workspace state',()=>{
 const state=create();state.dispatch('SET_PLAY_SETTINGS',{kind:'local',difficulty:3,color:'black'});
 state.dispatch('NAVIGATE_PAGE',{page:'play'});state.dispatch('SET_ANALYSIS_MODE',{enabled:true});
 const s=state.getState();assert.equal(s.play.kind,'local');assert.equal(s.play.difficulty,3);
 assert.equal(s.play.color,'black');assert.equal(s.workspace.page,'play');assert.equal(s.analysis.enabled,true);
 state.hydrate({workspace:{page:'unknown'}});assert.equal(state.getState().workspace.page,'analysis');
});
test('engine task completion ignores stale task identifiers',()=>{
 const state=create();state.dispatch('ENGINE_TASK_STARTED',{taskId:7,purpose:'analysis',generation:2});
 state.dispatch('ENGINE_TASK_FINISHED',{taskId:6});assert.equal(state.getState().engine.activeTaskId,7);
 state.dispatch('ENGINE_TASK_FINISHED',{taskId:7});assert.equal(state.getState().engine.activeTaskId,null);
});
test('state subscribers receive immutable snapshots and can unsubscribe',()=>{
 const state=create();let calls=0;const off=state.subscribe(snapshot=>{calls++;snapshot.control.aiMask=3;});
 state.dispatch('SET_AI_MASK',{mask:1});assert.equal(state.getState().control.aiMask,1);
 off();state.dispatch('SET_AI_MASK',{mask:2});assert.equal(calls,1);
});

test('new games advance a stable session identifier for engine task isolation',()=>{
 const state=create();state.dispatch('NEW_GAME');state.dispatch('NEW_GAME');
 const s=state.getState();assert.equal(s.game.revision,2);assert.equal(s.game.sessionId,2);
});
test('engine state records task purpose, session and position then ignores stale completion',()=>{
 const state=create();
 state.dispatch('ENGINE_TASK_STARTED',{taskId:11,generation:3,purpose:'live-analysis',sessionId:8,positionKey:'k8'});
 let s=state.getState();assert.equal(s.engine.status,'running');assert.equal(s.engine.sessionId,8);
 assert.equal(s.engine.positionKey,'k8');assert.equal(s.engine.purpose,'live-analysis');
 state.dispatch('ENGINE_TASK_FINISHED',{taskId:10});assert.equal(state.getState().engine.activeTaskId,11);
 state.dispatch('ENGINE_TASK_FINISHED',{taskId:11,workerReady:true});
 s=state.getState();assert.equal(s.engine.status,'ready');assert.equal(s.engine.activeTaskId,null);
});
test('worker reset invalidates active task metadata and advances generation',()=>{
 const state=create();state.dispatch('ENGINE_TASK_STARTED',{taskId:2,generation:1,purpose:'ai'});
 state.dispatch('ENGINE_WORKER_RESET',{generation:2});
 const s=state.getState();assert.equal(s.engine.generation,2);assert.equal(s.engine.status,'idle');
 assert.equal(s.engine.activeTaskId,null);assert.equal(s.engine.purpose,null);
});

test('workspace panel widths are part of the normalized shared state',()=>{
 const state=create();state.dispatch('SET_WORKSPACE_LAYOUT',{analysisPanelWidth:420,enginePanelWidth:100});
 const w=state.getState().workspace;
 assert.equal(w.analysisPanelWidth,360);assert.equal(w.enginePanelWidth,220);
 state.dispatch('SET_WORKSPACE_LAYOUT',{analysisPanelWidth:210,enginePanelWidth:330});
 const next=state.getState().workspace;assert.equal(next.analysisPanelWidth,210);assert.equal(next.enginePanelWidth,330);
});

test('analysis workspace remembers the selected mobile panel',()=>{
 const state=create();state.dispatch('SET_ANALYSIS_TAB',{tab:'engine'});
 assert.equal(state.getState().workspace.activeAnalysisTab,'engine');
 state.dispatch('SET_ANALYSIS_TAB',{tab:'invalid'});
 assert.equal(state.getState().workspace.activeAnalysisTab,'notation');
});

test('play settings normalize mode, difficulty and color as one state domain',()=>{
 const state=create();state.dispatch('SET_PLAY_SETTINGS',{kind:'local',difficulty:99,color:'black'});
 let p=state.getState().play;assert.equal(p.kind,'local');assert.equal(p.difficulty,5);assert.equal(p.color,'black');
 state.dispatch('SET_PLAY_SETTINGS',{kind:'unknown',difficulty:0,color:'invalid'});
 p=state.getState().play;assert.equal(p.kind,'ai');assert.equal(p.difficulty,1);assert.equal(p.color,'random');
});
