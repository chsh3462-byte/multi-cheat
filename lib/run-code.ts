import {prepareJavaProject} from './runtime-project';
export type RunEvent = {type:'output'|'input'|'error'|'done'|'progress'; value:string};
const javaBinaries=['compiler.wasm','compiler.wasm-deobfuscator.wasm','compile-classlib-teavm.bin','runtime-classlib-teavm.bin'];
// User programs run in a worker owned by a sandboxed, opaque-origin iframe.
const bridge = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'">
<script>
let worker;
onmessage=({source,data})=>{
  if(source!==parent)return;
  if(data.type==='stdin'){worker?.postMessage(data);return}
  if(data.type!=='launch'||worker)return;
  const url=URL.createObjectURL(new Blob([data.script],{type:'text/javascript'}));
  // The bundled runtimes are classic scripts loaded from an opaque-origin blob.
  worker=new Worker(url);
  worker.onerror=e=>parent.postMessage({type:'error',value:e.message||'실행 오류'},'*');
  worker.onmessage=({data:msg})=>{
    if(data.java){
      if(msg.type==='initialized'){parent.postMessage({type:'progress',value:'Java 컴파일 및 실행 중'},'*');worker.postMessage(data.job);}
      if(msg.type==='init-error')parent.postMessage({type:'error',value:String(msg.error)},'*');
      if(msg.type==='result'){
        if(msg.stdout)parent.postMessage({type:'output',value:msg.stdout},'*');
        parent.postMessage({type:msg.ok?'done':'error',value:msg.stderr||msg.error||''},'*');
      }
    }else parent.postMessage(msg,'*');
  };
  worker.postMessage(data.java?{cmd:'init',baseUrl:'https://engine.invalid/',assets:data.assets}:{...data.job,assets:data.assets});
};
parent.postMessage({type:'bridge-ready'},'*');
</script>`;
const javaLoader = `
const originalHandler=self.onmessage;
self.onmessage=event=>{
  if(event.data.cmd==='init'){
    const assets=event.data.assets;
    self.fetch=async url=>{
      const name=String(url).replace('https://engine.invalid/','');
      if(!Object.hasOwn(assets,name))throw Error('Unknown runtime resource');
      return new Response(assets[name],{headers:{'Content-Type':name.endsWith('.wasm')?'application/wasm':'application/octet-stream'}});
    };
  }
  return originalHandler(event);
};`;
async function resource(url:string,signal:AbortSignal) {
  const res=await fetch(url,{signal});
  if (!res.ok)throw Error('실행 엔진을 불러올 수 없습니다.');
  return res;
}
export function runCode(entry:string,files:Record<string,string>,input:string,onEvent:(e:RunEvent)=>void) {
  const frame=document.createElement('iframe'), abort=new AbortController();
  frame.hidden=true;frame.setAttribute('sandbox','allow-scripts');frame.title='코드 실행 환경';
  let closed=false, timeout:ReturnType<typeof setTimeout>, count=0;
  function stop(){closed=true;clearTimeout(timeout);abort.abort();window.removeEventListener('message',receive);frame.remove();}
  function arm(){clearTimeout(timeout);timeout=setTimeout(()=>finish('error','실행 시간 제한에 도달했습니다.'),60000);}
  function finish(type:'done'|'error',value:string){stop();onEvent({type,value});}
  async function launch(){
    const java=entry.endsWith('.java'), python=entry.endsWith('.py');
    onEvent({type:'progress',value:python?'Python 엔진 준비 중':java?'Java 엔진 준비 중':'실행 엔진 준비 중'});
    const sources=java?['/engines/java/worker-java.js']:python?['/engines/python/pyodide.js','/engines/python/factory.js','/python-worker.js']:/\.(c|cpp|h|hpp)$/.test(entry)?['/engines/project.js','/engines/cpp.js','/editor-worker.js']:['/engines/modules.js','/editor-worker.js'];
    const script=(await Promise.all(sources.map(async url=>(await resource(url,abort.signal)).text()))).join('\n;\n')+(java?javaLoader:'');
    const assets=java?Object.fromEntries(await Promise.all(javaBinaries.map(async name=>[name,await(await resource('/engines/java/teavm/'+name,abort.signal)).arrayBuffer()]))):python?Object.fromEntries(await Promise.all(['pyodide.asm.wasm','python_stdlib.zip','pyodide-lock.json'].map(async name=>[name,await(await resource('/engines/python/'+name,abort.signal)).arrayBuffer()]))):{};
    if(closed)return;
    const job=java?{cmd:'run',...prepareJavaProject(entry,files),input}:{type:'start',files,entry,input};
    frame.contentWindow?.postMessage({type:'launch',script,java,job,assets},'*');
  }
  function receive(event:MessageEvent){
    if(closed||event.source!==frame.contentWindow||!event.data)return;
    const {type,value}=event.data;
    if(type==='bridge-ready'){void launch().catch(e=>{if(!closed)finish('error',String(e))});return;}
    if(!['output','error','done','input','progress'].includes(type))return;
    if(++count>1300){finish('error','출력 한도를 초과했습니다.');return;}
    const text=String(value??'').slice(0,64000);
    if(type==='done'||type==='error'){finish(type,text);return;}
    if(type==='input')clearTimeout(timeout);
    onEvent({type,value:text});
  }
  window.addEventListener('message',receive);frame.srcdoc=bridge;document.body.appendChild(frame);arm();
  return {stop,input(value:string){arm();frame.contentWindow?.postMessage({type:'stdin',value},'*')}};
}
