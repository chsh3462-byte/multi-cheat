import assert from 'node:assert/strict';import {examples} from '../lib/examples.ts';import {initialState} from '../lib/protocol.ts';
const base=process.env.TEST_URL||'http://127.0.0.1:5173';
const client=crypto.randomUUID(),other=crypto.randomUUID(),payload={files:examples,language:'javascript',state:initialState,logs:[],status:'ready'};
async function post(body){const r=await fetch(base+'/api/rooms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});return {status:r.status,data:await r.json()};}
const a=await post({action:'create',client,payload});assert.equal(a.status,200);
const b=await post({action:'create',client:other,payload:{...payload,language:'python'}});assert.notEqual(a.data.id,b.data.id);
let row=await fetch(base+'/api/rooms?id='+a.data.id).then(r=>r.json());assert.ok(!('controller' in row));
assert.equal((await post({action:'save',client:other,id:a.data.id,revision:0,payload})).status,409);
assert.equal((await post({action:'save',client,id:a.data.id,revision:0,payload:{...payload,state:{...initialState,score:90}}})).status,200);
assert.equal((await post({action:'save',client,id:a.data.id,revision:0,payload})).status,409);
assert.equal((await post({action:'claim',client:other,id:a.data.id})).status,409);
row=await fetch(base+'/api/rooms?id='+b.data.id).then(r=>r.json());assert.equal(row.payload.state.score,0);assert.equal(row.payload.language,'python');
assert.equal((await post({action:'create',client,payload:{}})).status,400);
assert.equal((await fetch(base+'/api/rooms?id=bad')).status,400);
console.log('PASS: create/join, isolation, CAS conflicts, lease ownership, payload validation, controller privacy');
