import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import {prepareJavaProject,prepareCProject} from '../lib/runtime-project.ts';
const publicFile=name=>new URL('../public/'+name,import.meta.url);
function context(events,onEvent){
 const ctx=vm.createContext({console,setTimeout,clearTimeout,setImmediate,clearImmediate,TextEncoder,TextDecoder,URL,performance,Response,crypto,
   WorkerGlobalScope:class{static [Symbol.hasInstance](){return true}},importScripts(){throw Error('module worker')},location:new URL('blob:https://example.invalid/test'),postMessage:m=>{events.push(m);onEvent?.(m)}});
 ctx.self=ctx;return ctx;
}
async function run(entry,files,input='',replies=[]){
 const events=[],ctx=context(events,m=>{if(m.type==='input'&&replies.length)setTimeout(()=>ctx.onmessage({data:{type:'stdin',value:replies.shift()}}),0)}),python=entry.endsWith('.py');
 const scripts=python?['engines/python/pyodide.js','engines/python/factory.js','python-worker.js']:['engines/project.js','engines/cpp.js','editor-worker.js'];
 for(const file of scripts)vm.runInContext(fs.readFileSync(publicFile(file),'utf8'),ctx,{timeout:10000});
 const assets=python?Object.fromEntries(['pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'].map(n=>[n,fs.readFileSync(publicFile('engines/python/'+n))])):{};
 await ctx.onmessage({data:{type:'start',entry,files,input,assets}});
 return events;
}
const output=events=>events.filter(m=>m.type==='output').map(m=>m.value).join('');
test('CPython imports standard libraries, nested packages and relative siblings',{timeout:60000},async()=>{
 const events=await run('pkg/main.py',{'pkg/main.py':'import os, json, math, collections\nfrom .helper import value\nprint(value, math.sqrt(9), os.path.basename(__file__))\nprint(json.dumps(dict(collections.Counter("aba"))))','pkg/helper.py':'value = 42'});
 assert.equal(events.at(-1).type,'done',JSON.stringify(events));assert.match(output(events),/42 3.0 main.py/);assert.match(output(events),/"a": 2/);
});
test('Python prepared stdin and missing-package errors terminate clearly',{timeout:60000},async()=>{
 const events=await run('main.py',{'main.py':'print(int(input()) + 2)'},'40\n');assert.equal(events.at(-1).type,'done',JSON.stringify(events));assert.match(output(events),/42/);
 const missing=await run('main.py',{'main.py':'import this_package_does_not_exist'});assert.equal(missing.at(-1).type,'error');assert.match(missing.at(-1).value,/ModuleNotFoundError/);
});
test('Python interactive input either resumes or explains the browser stdin fallback',{timeout:60000},async()=>{
 const events=await run('main.py',{'main.py':'print(int(input("value: ")) + 2)'},'',['40']);
 if(events.some(m=>m.type==='input')){assert.equal(events.at(-1).type,'done',JSON.stringify(events));assert.match(output(events),/42/)}
 else{assert.equal(events.at(-1).type,'error');assert.match(events.at(-1).value,/stdin/)}
});
test('C accepts main(void), standard headers, local headers and companion source files',async()=>{
 const files={'main.c':'#include <stdio.h>\n#include "include/helper.h"\nint main(void) { printf("%d\\n", value()); return 0; }','include/helper.h':'#pragma once\nint value(void);','helper.c':'#include "include/helper.h"\nint value(void) { return 42; }'};
 const events=await run('main.c',files);assert.equal(events.at(-1).type,'done',JSON.stringify(events));assert.equal(output(events),'42\n');
 assert.throws(()=>prepareCProject('main.c',{'main.c':'#include "missing.h"'}),/missing.h/);
 assert.throws(()=>prepareCProject('main.c',{'main.c':'#include <not_supported.h>'}),/지원하지 않는 시스템 헤더/);
});
test('Java compiles package imports and runs a unique main from a helper selection',{timeout:60000},async()=>{
 const events=[],ctx=context(events);
 ctx.fetch=async url=>{const name=new URL(url).pathname.split('/').pop();return new Response(fs.readFileSync(publicFile('engines/java/teavm/'+name)),{headers:{'Content-Type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream'}})};
 vm.runInContext(fs.readFileSync(publicFile('engines/java/worker-java.js'),'utf8'),ctx);
 await ctx.onmessage({data:{cmd:'init',baseUrl:'https://engine.invalid/'}});assert.equal(events.at(-1).type,'initialized',JSON.stringify(events));
 const project=prepareJavaProject('helpers/Value.java',{'demo/Main.java':'package demo; import helpers.Value; import java.util.ArrayList; public class Main { public static void main(String[] args) { System.out.println(Value.get() + new ArrayList<>().size()); }}','helpers/Value.java':'package helpers; public class Value { public static int get() { return 42; }}'});
 assert.equal(project.mainClass,'demo.Main');
 await ctx.onmessage({data:{cmd:'run',...project,input:''}});assert.equal(events.at(-1).ok,true,JSON.stringify(events));assert.equal(events.at(-1).stdout,'42\n');
});
