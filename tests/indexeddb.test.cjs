'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/services/indexeddb.js'),'utf8');

function createContext(indexedDB){
  const window={};
  if(indexedDB)window.indexedDB=indexedDB;
  const sandbox=vm.createContext({window,indexedDB,setTimeout,clearTimeout,Promise,Date});
  vm.runInContext(source,sandbox,{filename:'indexeddb.js',timeout:5000});
  return{sandbox,persistence:window.JiuziqiPersistence};
}

test('persistence degrades safely when IndexedDB is unavailable',async()=>{
  const {persistence}=createContext(null);
  const target=new Map();
  assert.equal(await persistence.restore(target),false);
  assert.equal(await persistence.put('game','serialized'),false);
  const diagnostics=persistence.diagnostics();
  assert.equal(diagnostics.available,false);
  assert.equal(diagnostics.opened,false);
  assert.equal(diagnostics.lastError,null);
});

test('blocked IndexedDB opening reports a recoverable diagnostic without blocking startup',async()=>{
  const blockedDb={open(){
    const request={};
    setTimeout(()=>request.onblocked(),0);
    return request;
  }};
  const {persistence}=createContext(blockedDb);
  assert.equal(await persistence.restore(new Map()),false);
  const diagnostics=persistence.diagnostics();
  assert.equal(diagnostics.available,true);
  assert.equal(diagnostics.opened,false);
  assert.equal(diagnostics.lastError,'IndexedDB 被其他页面阻塞');
});

test('a failed IndexedDB open can be retried after the blocking condition is removed',async()=>{
  let fail=true;
  const database={
    objectStoreNames:{contains:()=>true},
    close(){},
    transaction(){
      return{objectStore(){return{getAll(){const request={};setTimeout(()=>{request.result=[{key:'restored',value:42}];request.onsuccess();},0);return request;}};}};
    }
  };
  const indexDb={open(){
    const request={};
    if(fail)setTimeout(()=>request.onblocked(),0);
    else setTimeout(()=>{request.result=database;request.onsuccess();},0);
    return request;
  }};
  const {persistence}=createContext(indexDb);
  const target=new Map();
  assert.equal(await persistence.restore(target),false);
  fail=false;
  assert.equal(await persistence.restore(target),true);
  assert.equal(target.get('restored'),42);
  assert.equal(persistence.diagnostics().opened,true);
});
