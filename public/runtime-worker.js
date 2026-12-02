let runtime,reset,step,restore,evaluate,snapshot,lang,queue=Promise.resolve(),stdin=[],waitInput=null;
const send=(type,value)=>postMessage({type,value});
const readInput=()=>new Promise(resolve=>{if(stdin.length)resolve(stdin.shift());else{waitInput=resolve;send('input-request','입력을 기다립니다. /stdin 내용을 보내세요.')}});
onmessage=({data:d})=>{
 if(d.type==='stdin'){if(waitInput){waitInput(d.value);waitInput=null}else stdin.push(d.value);return}
 queue=queue.then(()=>handle(d)).catch(e=>send(d.type==='start'||d.type==='input'?'error':'command-error',String(e?.stack||e)));
};
async function handle(d){
 if(d.type==='start'){
 lang=d.language;const assets=d.assets||{},dependencies=d.packages||[];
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
  await runtime.runPythonAsync(d.code);
  reset=()=>runtime.globals.get('reset')();step=(x,y,t)=>runtime.globals.get('step')(x,y,t);
  restore=s=>{if(!runtime.globals.has('restore'))throw Error('restore(state) 함수를 추가하세요. 가이드 예제 참고');return runtime.globals.get('restore')(JSON.stringify(s))};
  snapshot=()=>runtime.globals.get('snapshot')();
  evaluate=s=>runtime.runPythonAsync(s);
 }else{
  const packages={import:async name=>{const p=dependencies.find(p=>p.kind==='npm'&&p.name===name);if(!p)throw Error('패키지 관리자에서 먼저 추가하세요');return import('https://esm.sh/'+p.name+'@'+p.version)}};
  const customConsole={log:(...a)=>send('log',a.map(v=>typeof v==='object'?JSON.stringify(v):v).join(' ')),error:(...a)=>send('log',a.join(' '))};
  const AsyncFunction=Object.getPrototypeOf(async function(){}).constructor;
  const bridge=await new AsyncFunction('console','asset','packages','read_input',d.code+';return {reset,step,snapshot,restore:typeof restore==="function"?restore:null,evaluate:(source)=>eval(source)}')(customConsole,asset,packages,readInput);
  ({reset,step,snapshot,evaluate}=bridge);restore=s=>{if(!bridge.restore)throw Error('restore(state) 함수를 추가하세요.');return bridge.restore(s)};
 }
 send('state',await reset());send('ready',true);
 }else if(d.type==='input')send('state',await step(d.dx,d.dy,d.dt));
 else if(d.type==='restore'){send('restored',await restore(d.value))}
 else if(d.type==='terminal'){
  const value=await evaluate(d.value);if(value!==undefined&&value!==null){send('log',String(value));value?.destroy?.()}
  send('state',await snapshot());send('command-done',true);
 }
}
