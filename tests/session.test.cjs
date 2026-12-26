'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/services/session.js'),'utf8');

function createContext(){
  const sandbox=vm.createContext({console});
  vm.runInContext(`
    let mode=0,campaign=false,puzzle=-1,aiSide=0,aiMask=0;
    let activeStep=-1,mainLineSave=null,branchOriginStep=-1;
    let researchMode={active:false,phase:'inactive'};
    let gamePageActive=false,editorWindowOpen=false;
    const MODES=['local','novice','apprentice','strong','expert','master'];
    const PUZZLES=Array(30).fill(null),writes={};
    const store={set:(key,value)=>{writes[key]=value;}};
    const Game={deserialize:value=>{if(value!=='valid-save')throw new Error('invalid');return {};}};
  `,sandbox);
  vm.runInContext(source+`
    this.session=SessionState;
    this.readState=()=>({mode,campaign,puzzle,aiSide,aiMask,activeStep,mainLineSave,
      branchOriginStep,researchMode:{...researchMode},gamePageActive,editorWindowOpen});
    this.readWrites=()=>({...writes});
  `,sandbox);
  return sandbox;
}
test('session restore normalizes state and derives the effective AI side',()=>{
  const c=createContext();
  c.session.restore({mode:99,campaign:true,puzzle:100,aiMask:3,aiSide:2,activeStep:-8,
    mainLineSave:'valid-save',branchOriginStep:4,researchMode:{active:true,phase:'analysis'},
    gamePageActive:1,editorWindowOpen:1});
  assert.deepEqual(JSON.parse(JSON.stringify(c.readState())),{
    mode:5,campaign:true,puzzle:-1,aiSide:0,aiMask:3,activeStep:-1,mainLineSave:'valid-save',
    branchOriginStep:4,researchMode:{active:true,phase:'analysis'},gamePageActive:true,editorWindowOpen:true
  });
  assert.equal(JSON.stringify(c.readWrites()),JSON.stringify({mode:5,campaign:true}));
});
test('invalid main-line data and research phases are discarded',()=>{
  const c=createContext();
  c.session.commit({mode:2,aiMask:1,mainLineSave:'bad-save',researchMode:{active:true,phase:'invalid'}});
  const state=JSON.parse(JSON.stringify(c.readState()));
  assert.equal(state.mainLineSave,null);
  assert.equal(state.researchMode.active,false);
  assert.equal(state.aiSide,1);
  assert.equal(state.aiMask,1);
});
test('partial commits preserve unrelated session state',()=>{
  const c=createContext();
  c.session.commit({mode:3,aiMask:2,gamePageActive:true});
  c.session.commit({campaign:true});
  const state=JSON.parse(JSON.stringify(c.readState()));
  assert.equal(state.mode,3);assert.equal(state.campaign,true);
  assert.equal(state.aiSide,2);assert.equal(state.gamePageActive,true);
});

test('an aiSide-only update also synchronizes the AI mask',()=>{
  const c=createContext();
  c.session.commit({aiSide:2});
  assert.equal(c.readState().aiMask,2);
  c.session.commit({aiSide:0});
  assert.equal(c.readState().aiMask,0);
});
