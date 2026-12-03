// CPython runs in an opaque-origin worker with only these bundled runtime assets.
let pendingInput;
onmessage=async({data})=>{
 if(data.type==='stdin'){pendingInput?.(String(data.value));pendingInput=null;return}
 if(data.type!=='start')return;
 const emit=(type,value)=>postMessage({type,value});
 let count=0;
 const output=line=>{if(++count>1200)throw Error('출력 한도를 초과했습니다.');emit('output',String(line).slice(0,8000)+'\n')};
 try{
   self.fetch=async url=>{
     const key=String(url).replace('https://engine.invalid/','');
     if(!Object.hasOwn(data.assets,key))throw Error('외부 Python 패키지는 설치되어 있지 않습니다: '+key);
     return new Response(data.assets[key],{headers:{'Content-Type':key.endsWith('.wasm')?'application/wasm':'application/octet-stream'}});
   };
   const input=String(data.input||'').split('\n');if(input.at(-1)==='')input.pop();
   const py=await loadPyodide({indexURL:'https://engine.invalid/',createPyodideModule:PyodideFactory.default,
     stdin:()=>input.shift()??null,stdout:output,stderr:output});
   py.registerJsModule('mc_io',{
     available:()=>input.length>0,
     take:()=>input.shift(),
     read:prompt=>{emit('input',String(prompt));return new Promise(resolve=>{pendingInput=resolve})}
   });
   emit('progress','Python 실행 중');
   py.FS.mkdirTree('/workspace');
   for(const [name,body] of Object.entries(data.files)){
     if(name.startsWith('/')||name.split('/').some(p=>!p||p==='..'||p==='.')||name.includes('\\'))throw Error('잘못된 파일 경로: '+name);
     const target='/workspace/'+name;py.FS.mkdirTree(target.slice(0,target.lastIndexOf('/')));py.FS.writeFile(target,body,{encoding:'utf8'});
   }
   py.FS.chdir('/workspace');
   py.globals.set('_mc_entry',data.entry);
   await py.runPythonAsync(`import sys, os, builtins, mc_io
from pyodide.ffi import can_run_sync, run_sync
def _mc_input(prompt=''):
    if mc_io.available():
        if prompt: print(prompt, end='')
        return mc_io.take()
    if can_run_sync():
        return str(run_sync(mc_io.read(str(prompt))))
    raise EOFError('이 브라우저에서는 stdin 명령으로 입력을 먼저 준비하세요.')
builtins.input = _mc_input
sys.path.insert(0, '/workspace')
sys.path.insert(0, os.path.dirname('/workspace/' + _mc_entry))
_mc_globals = {'__name__': '__main__', '__file__': '/workspace/' + _mc_entry, '__package__': os.path.dirname(_mc_entry).replace('/', '.') or None}
with open('/workspace/' + _mc_entry, encoding='utf-8') as _mc_file:
    exec(compile(_mc_file.read(), '/workspace/' + _mc_entry, 'exec'), _mc_globals)
`);
   emit('done','');
 }catch(error){
   let message=String(error);
   if(message.includes('EOFError'))message+='\n입력값은 실행 전에 터미널에서 stdin <값>으로 준비하세요. 여러 줄은 \\n으로 구분합니다.';
   if(message.includes('ModuleNotFoundError'))message+='\n프로젝트 파일 경로를 확인하세요. 외부 pip 패키지는 이 실행기에 기본 설치되어 있지 않습니다.';
   emit('error',message);
 }
};
