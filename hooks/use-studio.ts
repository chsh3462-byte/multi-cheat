import {useCallback,useEffect,useRef,useState} from 'react';
import {runCode} from '../lib/run-code';
import {previewPage,webPreview} from '../lib/web-preview';
export type Entity={x:number;y:number;w:number;h:number;color:string;name:string};
export type Frame={entities:Entity[]; output:string; html?:string; interactive?:boolean};
const blank:Frame={entities:[],output:''};
export function useStudio(scope:string, speed:number) {
  const engine=useRef<ReturnType<typeof runCode>|null>(null);
  const generation=useRef(0);
  const [revision,setRevision]=useState(0);
  const [status,setStatus]=useState('대기'),[output,setOutput]=useState(''),[logs,setLogs]=useState<string[]>([]);
  const [frames,setFrames]=useState<Frame[]>([]),[index,setIndex]=useState(0),[playing,setPlaying]=useState(false);
  const [elapsed,setElapsed]=useState(0),[slots,setSlots]=useState<Record<string,Frame>>({});
  const [needsInput,setNeedsInput]=useState(false),stdin=useRef('');
  const mark=useCallback((s:string)=>setLogs(prev=>[...prev.slice(-99),s]),[]);
  const stop=useCallback(()=>{generation.current++;engine.current?.stop();engine.current=null;setNeedsInput(false);setPlaying(false);setFrames(prev=>prev.some(frame=>frame.interactive)?[]:prev);setStatus('중지');},[]);
  const reset=useCallback(()=>{stop();setRevision(v=>v+1);setOutput('');setFrames([]);setIndex(0);setElapsed(0);setStatus('대기');},[stop]);
  useEffect(()=>{
    reset();setLogs([]);stdin.current='';
    try{setSlots(JSON.parse(localStorage.getItem('mc-checkpoints:'+scope)||'{}'))}catch{setSlots({})}
    return ()=>{generation.current++;engine.current?.stop()};
  },[scope,reset]);
  useEffect(()=>{
    if(!playing||!frames.length)return;
    if(index>=frames.length-1){setPlaying(false);return;}
    const timer=setTimeout(()=>setIndex(i=>Math.min(i+1,frames.length-1)),100/speed);
    return ()=>clearTimeout(timer);
  },[playing,index,frames.length,speed]);
  const run=useCallback((entry:string,files:Record<string,string>)=>{
    reset();
    const page=previewPage(entry,files);
    if(page!==undefined){
      setFrames([{entities:[],output:entry,html:webPreview(entry,files,page),interactive:!entry.endsWith('.css')}]);setStatus('미리보기 완료');mark(entry+' · 미리보기');return;
    }
    if(!/\.(js|mjs|py|java|c|cpp|h|hpp)$/.test(entry)||!files[entry]?.trim()){setStatus('실행할 코드를 입력하세요.');return}
    setStatus('실행 중');mark(entry+' · 실행 시작');
    const start=performance.now();let pending='',received=0;
    function record(line:string){
      let entities:Entity[]=[];
      try {
        const obj=JSON.parse(line);
        if(Array.isArray(obj?.entities))entities=obj.entities.slice(0,200).filter((e:any)=>e&&Number.isFinite(e.x)&&Number.isFinite(e.y)).map((e:any)=>({
          x:e.x,y:e.y,w:Number(e.w)||12,h:Number(e.h)||12,name:String(e.name??'').slice(0,40),
          color:/^#[\da-f]{3,8}$/i.test(e.color)?e.color:'#66d5c7'}));
      }catch{}
      received++;setFrames(prev=>[...prev.slice(-299),{entities,output:line.slice(0,8000)}]);
    }
    const ticket=generation.current;
    engine.current=runCode(entry,files,stdin.current,e=>{
      if(ticket!==generation.current)return;
      if(e.type==='progress'){setStatus(e.value)}else if(e.type==='output'){
        setOutput(prev=>(prev+e.value).slice(-64000));pending+=e.value;
        const lines=pending.split('\n');pending=lines.pop()??'';for(const line of lines)record(line);
      }else if(e.type==='input'){
        setNeedsInput(true);setStatus('입력 대기');if(e.value)setOutput(prev=>prev+e.value);
      }else if(e.type==='error'||e.type==='done'){
        engine.current=null;setNeedsInput(false);
        if(pending)record(pending);
        const result=e.type==='error'?'실행 오류':'실행 완료';
        if(e.value)setOutput(prev=>(prev+'\n'+e.value).slice(-64000));
        if(!received)record(e.value||'실행 완료 · 출력 없음');
        setElapsed(performance.now()-start);setStatus(result);mark(entry+' · '+result+(e.value?' · '+e.value:''));
        setPlaying(received>1);
      }
    });
  },[reset,mark]);
  const current=frames[index]??blank;
  function command(text:string,entry:string,files:Record<string,string>){
    if(needsInput){engine.current?.input(text);setNeedsInput(false);setStatus('실행 중');return}
    const cmd=text.trim();
    if(cmd==='run')run(entry,files);
    else if(cmd==='stop')stop();
    else if(cmd==='clear')setOutput('');
    else if(cmd.startsWith('stdin ')){stdin.current=cmd.slice(6).replaceAll('\\n','\n')+'\n';setOutput(v=>v+'\n표준 입력 준비됨\n')}
    else setOutput(v=>v+'\n'+(cmd==='files'?Object.keys(files).join('\n'):cmd==='help'?'run · stop · clear · files · stdin <text>':'알 수 없는 명령입니다. help를 입력하세요.')+'\n');
  }
  function checkpoint(slot:string){
    if(!frames.length)return;
    const next={...slots,[slot]:current};localStorage.setItem('mc-checkpoints:'+scope,JSON.stringify(next));setSlots(next);
  }
  function restore(slot:string){
    if(!slots[slot])return;stop();setFrames([slots[slot]]);setIndex(0);setStatus('체크포인트 복원');mark('슬롯 '+slot+' · 미리보기 복원');
  }
  return {run,stop,reset,revision,status,output,logs,elapsed,frames,index,current,slots,checkpoint,restore,command,needsInput,
    seek(i:number){setPlaying(false);setIndex(i)},pause(){setPlaying(false)},play(){if(index===frames.length-1)setIndex(0);setPlaying(true)}};
}
