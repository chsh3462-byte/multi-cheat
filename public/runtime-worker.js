let runtime,reset,step;
const send=(type,value)=>postMessage({type,value});
onmessage=async({data:d})=>{
try{
if(d.type==='start'){
 if(d.language==='python'){
  send('log','Python 런타임을 불러오는 중…');
  importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
  runtime=await loadPyodide({stdout:s=>send('log',s),stderr:s=>send('log',s)});
  await runtime.runPythonAsync(d.code);
  const pyReset=runtime.globals.get('reset'),pyStep=runtime.globals.get('step');
  reset=()=>pyReset(); step=(x,y,t)=>pyStep(x,y,t);
 }else{
  const customConsole={log:(...a)=>send('log',a.join(' ')),error:(...a)=>send('log',a.join(' '))};
  ({reset,step}=new Function('console',d.code+';return {reset,step}')(customConsole));
 }
 send('state',await reset());send('ready',true);
}else if(d.type==='input')send('state',await step(d.dx,d.dy,d.dt));
}catch(e){send('error',String(e?.stack||e));}
};