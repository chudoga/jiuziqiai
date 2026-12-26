'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../js/services/indexeddb.js'),'utf8');
function create(){
 const rows=new Map();let transactions=0;
 const db={objectStoreNames:{contains:()=>true},close(){},transaction(){
  transactions++;const tx={objectStore(){return{put(row){rows.set(row.key,row);},getAll(){const req={};queueMicrotask(()=>{req.result=[...rows.values()];req.onsuccess&&req.onsuccess();});return req;}}}};
  queueMicrotask(()=>tx.oncomplete&&tx.oncomplete());return tx;
 }};
 const window={indexedDB:{}};const context=vm.createContext({window,indexedDB:{open(){const req={result:db};queueMicrotask(()=>req.onsuccess&&req.onsuccess());return req;}},setTimeout,clearTimeout,Date,Promise,Map});
 vm.runInContext(source,context);return{api:window.JiuziqiPersistence,rows,getTransactions:()=>transactions};
}
test('IndexedDB persistence serializes writes and flush waits for all pending records',async()=>{
 const {api,rows,getTransactions}=create();const a=api.put('a',{value:1}),b=api.put('b',{value:2}),c=api.put('a',{value:3});
 assert.equal(await a,true);assert.equal(await b,true);assert.equal(await c,true);assert.equal(await api.flush(),true);
 assert.equal(rows.get('a').value.value,3);assert.equal(rows.get('b').value.value,2);assert.equal(api.diagnostics().pendingWrites,0);assert.equal(getTransactions(),3);
});
test('IndexedDB restore preserves existing localStorage values and fills missing keys',async()=>{
 const {api}=create();await api.put('existing','newer');await api.put('missing','restored');
 const target={has:key=>key==='existing',set(key,value){this[key]=value;}};
 assert.equal(await api.restore(target),true);assert.equal(target.missing,'restored');assert.equal(target.existing,undefined);
});
