import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {parseState} from '../lib/protocol.ts';
const source=fs.readFileSync(new URL('../examples/game.js',import.meta.url),'utf8');
test('restore replaces runtime position, speed, coins, walls and appearance; next step uses edits',()=>{
 const c=vm.createContext({});vm.runInContext(source+';globalThis.api={reset,step,restore}',c);
 const start=JSON.parse(JSON.stringify(c.api.reset()));
 const edited={...start,player:{x:250,y:50},speed:60,hp:2,score:70,coins:[[500,300]],walls:[],sprite:'assets/test.png'};
 assert.deepEqual(JSON.parse(JSON.stringify(c.api.restore(edited))),edited);
 assert.equal(c.api.step(1,0,.05).player.x,253);
 c.api.restore(start);
 assert.equal(c.api.step(1,0,.05).player.x,57);
 assert.equal(c.api.step(0,0,.01).score,0);
});
test('worker serializes terminal, restore, and input against the actual code closure',async()=>{
 const events=[],c=vm.createContext({postMessage:e=>events.push(e),console,fetch,URL,performance});
 vm.runInContext(fs.readFileSync(new URL('../public/runtime-worker.js',import.meta.url),'utf8'),c);
 async function send(data){c.onmessage({data});await vm.runInContext('queue',c);}
 await send({type:'start',language:'javascript',code:source});
 await send({type:'terminal',value:'SPEED = 300; x = 80; snapshot()'});
 await send({type:'input',dx:1,dy:0,dt:.05});
 assert.equal(events.filter(e=>e.type==='state').at(-1).value.player.x,95);
 const old={...events[0].value,player:{x:48,y:48}};
 await send({type:'restore',value:old});
 assert.equal(events.at(-1).type,'restored');
 assert.equal(events.at(-1).value.player.x,48);
 await send({type:'terminal',value:'throw new Error("test")'});
 assert.equal(events.at(-1).type,'command-error');
 await send({type:'input',dx:0,dy:0,dt:.01});
 assert.equal(events.filter(e=>e.type==='state').at(-1).value.player.x,48);
});
test('asset paths cannot escape the room asset namespace',()=>{
 const c=vm.createContext({});vm.runInContext(source+';globalThis.s=reset()',c);
 assert.throws(()=>parseState({...c.s,sprite:'https://example.com/x.png'}));
 assert.throws(()=>parseState({...c.s,sprite:'assets/../../x'}));
 assert.equal(parseState({...c.s,sprite:'assets/player.png'}).sprite,'assets/player.png');
});