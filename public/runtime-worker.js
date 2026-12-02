let runtime,reset,step,restore,evaluate,snapshot,lang,onInput,started=0,queue=Promise.resolve(),stdin=[],waitInput=null;
const send=(type,value)=>postMessage({type,value});
const readInput=()=>new Promise(resolve=>{if(stdin.length)resolve(stdin.shift());else{waitInput=resolve;send('input-request','입력을 기다립니다. /stdin 내용을 보내세요.')}});
onmessage=({data:d})=>{
 if(d.type==='stdin'){if(waitInput){waitInput(d.value);waitInput=null}else stdin.push(d.value);return}
 queue=queue.then(()=>handle(d)).catch(e=>send(d.type==='start'||d.type==='input'?'error':'command-error',String(e?.stack||e)));
};
async function handle(d){
 if(d.type==='start'){
 lang=d.language;started=performance.now();const assets=d.assets||{},dependencies=d.packages||[];
 const asset=p=>{if(!assets[p])throw Error('에셋 없음: '+p);return assets[p]};
 if(lang==='python'){
  send('log','Python 런타임 준비 중…');importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
  runtime=await loadPyodide({stdout:s=>send('log',s),stderr:s=>send('log',s)});
  runtime.setStdin({stdin:()=>stdin.length?stdin.shift():null});
  runtime.globals.set('_read_input_js',readInput);
  await runtime.runPythonAsync('async def read_input():\n    return await _read_input_js()');
  runtime.FS.mkdirTree('/home/pyodide/assets');
  for(const [p,url]of Object.entries(assets)){const r=await fetch(url);if(!r.ok)throw Error('에셋 다운로드 실패');runtime.FS.writeFile('/home/pyodide/'+p,new Uint8Array(await r.arrayBuffer()))}
  runtime.globals.set('_assets_json',JSON.stringify(assets));
  await runtime.runPythonAsync('import json\n_asset_urls=json.loads(_assets_json)\ndef asset(path): return _asset_urls[path]');
  if(dependencies.length){await runtime.loadPackage('micropip');const micropip=runtime.pyimport('micropip');for(const p of dependencies.filter(p=>p.kind==='pip')){send('log','설치: '+p.name);await micropip.install(p.name+'=='+p.version)}micropip.destroy()}
  for(const [p,code]of Object.entries(d.files||{})){const full='/home/pyodide/'+p;runtime.FS.mkdirTree(full.slice(0,full.lastIndexOf('/')));runtime.FS.writeFile(full,code)}
  runtime.globals.set('_entry_path',d.entry||'game.py');runtime.globals.set('_seed',d.seed??42);
  await runtime.runPythonAsync('import sys, os, random\nrandom.seed(_seed)\nsys.path.insert(0, os.path.dirname(os.path.abspath(_entry_path)))\n__file__ = _entry_path');
  await runtime.runPythonAsync(d.code);
  if(runtime.globals.has('set_seed'))runtime.globals.get('set_seed')(d.seed??42);
  const pyInput=runtime.globals.has('on_input')?runtime.globals.get('on_input'):null,pyReset=runtime.globals.get('reset'),pyStep=runtime.globals.get('step'),pyRestore=runtime.globals.has('restore')?runtime.globals.get('restore'):null,pySnapshot=runtime.globals.get('snapshot');
  onInput=pyInput?s=>pyInput(JSON.stringify(s)):null;reset=()=>pyReset();step=(x,y,t)=>pyStep(x,y,t);
  restore=s=>{if(!pyRestore)throw Error('restore(state) 함수를 추가하세요.');return pyRestore(JSON.stringify(s))};
  snapshot=()=>pySnapshot();
  evaluate=s=>runtime.runPythonAsync(s);
 }else{
  const packages={import:async name=>{const p=dependencies.find(p=>p.kind==='npm'&&p.name===name);if(!p)throw Error('패키지 관리자에서 먼저 추가하세요');return import('https://esm.sh/'+p.name+'@'+p.version)}};
  const customConsole={log:(...a)=>send('log',a.map(v=>typeof v==='object'?JSON.stringify(v):v).join(' ')),error:(...a)=>send('log',a.join(' '))};
  const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
  const modules={};
  const resolve=(request,from)=>{const parts=(request.startsWith('.')?(from.split('/').slice(0,-1).join('/')+'/'+request):request).split('/'),out=[];for(const p of parts){if(p==='..')out.pop();else if(p&&p!=='.')out.push(p)}const name=out.join('/');return name.endsWith('.js')?name:name+'.js'};
  const requireFrom=from=>request=>{const p=resolve(request,from);if(modules[p])return modules[p].exports;if(!(p in (d.files||{})))throw Error('Module not found: '+p);const m={exports:{}};modules[p]=m;new Function('module','exports','require','console','asset',d.files[p])(m,m.exports,requireFrom(p),customConsole,asset);return m.exports};
  const bridge=await new AsyncFunction('console','asset','packages','read_input','require',d.code+';return {reset,step,snapshot,onInput:typeof onInput==="function"?onInput:null,setSeed:typeof setSeed==="function"?setSeed:null,restore:typeof restore==="function"?restore:null,evaluate:(source)=>eval(source)}')(customConsole,asset,packages,readInput,requireFrom(d.entry||'game.js'));
  bridge.setSeed?.(d.seed??42);onInput=bridge.onInput;
  ({reset,step,snapshot,evaluate}=bridge);restore=s=>{if(!bridge.restore)throw Error('restore(state) 함수를 추가하세요.');return bridge.restore(s)};
 }
 send('state',await reset());send('ready',true);
 }else if(d.type==='input'){const t=performance.now();if(onInput)await onInput(d);send('state',await step(d.dx,d.dy,d.dt));send('metrics',{tickMs:performance.now()-t,uptimeMs:performance.now()-started,heapBytes:lang==='python'?(runtime?._module?.HEAPU8?.byteLength??null):(performance.memory?.usedJSHeapSize??null)});}
 else if(d.type==='restore'){send('restored',await restore(d.value))}
 else if(d.type==='terminal'){
  const value=await evaluate(d.value);if(value!==undefined&&value!==null){send('log',String(value));value?.destroy?.()}
  send('state',await snapshot());send('command-done',true);
 }
}
