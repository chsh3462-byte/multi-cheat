'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Play,Square,RotateCcw,Share2,Plus,Code2,Terminal,ChevronDown,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Copy,Check,FolderCode,Radio,Settings2,Download,BookOpen,Gamepad2,Maximize2,Wifi,Lock,FileCode2,X} from 'lucide-react';
import {ProjectFiles,GitHubProject} from '../components/project-tools';
import {defaults,defaultProject,sourceFiles,fileLanguage,validateProject,type Project} from '../lib/project';
import {renderScene,canvasToWorld} from '../lib/render-scene';
import {highlight} from '../components/code-highlight';
import {Files,Search,GitBranch,Layers,PanelLeft,ChevronRight,Shield,MoreHorizontal,Braces,Activity,FolderOpen,CircleUserRound,Trash2} from 'lucide-react';
import {legacyExamples} from '../lib/legacy-examples';
import {examples,type Language} from '../lib/examples';
import {useCollaboration,Collaborators,RemoteCursors,Chat,useAssets,AssetManager,Inspector,Packages,peerColor,type Dependency} from '../components/studio-tools';
import {initialState,parseState,type GameState} from '../lib/protocol';
type Log={time:string;message:string;kind:string};
const fileNames={javascript:'game.js',python:'game.py',java:'Game.java'};
const names={javascript:'JavaScript',python:'Python',java:'Java'};
const cleanCode=(v:any):v is typeof examples=>v&&Object.keys(examples).every(k=>typeof v[k]==='string'&&v[k].length<40000);
const migrateExamples=(files:typeof examples)=>Object.fromEntries(Object.entries(files).map(([k,v])=>[k,v.trim()===legacyExamples[k as Language].trim()?examples[k as Language]:v])) as typeof examples;
export default function Home(){
 const [language,setLanguage]=useState<Language>('javascript'),[files,setFiles]=useState({...examples}),[state,setState]=useState<GameState>(initialState),[logs,setLogs]=useState<Log[]>([]),[status,setStatus]=useState('ready'),[auto,setAuto]=useState(false),[room,setRoom]=useState(''),[owner,setOwner]=useState(true),[connection,setConnection]=useState('로컬 연습'),[modal,setModal]=useState(''),[joinCode,setJoinCode]=useState(''),[toast,setToast]=useState(''),[tab,setTab]=useState('console'),[copied,setCopied]=useState(false),[fps,setFps]=useState(0);
 const [explorerOpen,setExplorerOpen]=useState(true),[searchOpen,setSearchOpen]=useState(false),[search,setSearch]=useState(''),[mobileExplorer,setMobileExplorer]=useState(false);

 const [project,setProject]=useState<Project>(structuredClone(defaultProject)),[activePath,setActivePath]=useState('game.js'),[role,setRole]=useState<'edit'|'play'|'spectate'>('edit'),[hitboxes,setHitboxes]=useState(false),[metrics,setMetrics]=useState<{tickMs:number;uptimeMs:number;heapBytes:number|null}>({tickMs:0,uptimeMs:0,heapBytes:null}),[renderMs,setRenderMs]=useState(0),[slot,setSlot]=useState(1),[bootVersion,setBootVersion]=useState(0);
 const pendingState=useRef<GameState|null>(null),pointer=useRef({x:0,y:0,down:false}),restoringProject=useRef(false);
 const canEdit=owner&&role==='edit',allSources=sourceFiles(files,project),currentCode=allSources[activePath]||'';
 function updateCode(code:string){if(!canEdit)return;const base=(Object.keys(fileNames) as Language[]).find(l=>fileNames[l]===activePath);if(base)setFiles({...files,[base]:code});else setProject({...project,extra:{...project.extra,[activePath]:code}})}
 function openFile(p:string,follow=false){if(!(p in sourceFiles(latest.current.files||files,latest.current.project||project)))return;setActivePath(p);if(/\.(js|py|java)$/.test(p))setLanguage(fileLanguage(p));if(!follow)collab.setFollow('');setMobileExplorer(false)}
 function addFile(p:string,code=''){if(!canEdit)return;const next={...project,extra:{...project.extra,[p]:code}};if(!validateProject(next)){notify('파일 수/크기/경로 한도를 확인하세요.');return}setProject(next);setActivePath(p);if(/\.(js|py|java)$/.test(p))setLanguage(fileLanguage(p))}
 function starter(){let i=1,p='';do{p=language==='java'?'GameStarter'+i+'.java':'starter_'+i+(language==='python'?'.py':'.js');i++}while(p in allSources);const code=language==='java'?examples.java.replace('public class Game','public class '+p.slice(0,-5)):examples[language];const next={...project,extra:{...project.extra,[p]:code},entries:{...project.entries,[language]:p}};if(!validateProject(next)){notify('프로젝트 크기 한도입니다.');return}setProject(next);setActivePath(p);notify('스타터 파일과 진입점을 추가했습니다. Run으로 실행하세요.')}
 function importFiles(incoming:Record<string,string>){if(!canEdit)return;const base={...files},extra={...project.extra};for(const [p,s]of Object.entries(incoming)){const l=(Object.keys(fileNames) as Language[]).find(l=>fileNames[l]===p);if(l)base[l]=s;else extra[p]=s}const next={...project,extra};if(!validateProject(next))throw Error('프로젝트 파일 한도 초과');stop();setAuto(false);setFiles(base);setProject(next)}
 async function changeRole(next:'edit'|'play'|'spectate'){try{setAuto(false);if(next==='spectate'){if(room&&owner)await api({action:'release',id:room,client:client.current});stop();setOwner(false)}else if(!owner){if(room)await api({action:'claim',id:room,client:client.current});setOwner(true);setStatus('ready')}setRole(next)}catch(e){notify('다른 진행자가 사용 중입니다. 권한 해제 후 다시 시도하세요.')}}
 async function saveCheckpoint(){if(!owner)return;pause();const p={files:latest.current.files,project:latest.current.project,state:latest.current.state,language:latest.current.runtimeLanguage,dependencies:latest.current.dependencies};try{if(room)await fetch('./api/checkpoints',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room,slot,client:client.current,payload:p})}).then(check);else localStorage.setItem('mc-checkpoint-'+slot,JSON.stringify(p));notify('체크포인트 '+slot+' 저장 완료 · 코드/상태/시드')}catch(e){notify(String(e))}}
 async function loadCheckpoint(){if(!owner)return;try{const p=room?(await fetch('./api/checkpoints?room='+room+'&slot='+slot).then(check)).payload:JSON.parse(localStorage.getItem('mc-checkpoint-'+slot)||'null');if(!p||!cleanCode(p.files)||!validateProject(p.project))throw Error('빈 슬롯 또는 지원하지 않는 체크포인트');const s=parseState(p.state);stop();setAuto(false);setFiles(p.files);setProject(p.project);setDependencies(p.dependencies||[]);setLanguage(p.language);setActivePath(p.project.entries[p.language]);pendingState.current=s;setBootVersion(v=>v+1)}catch(e){notify(String(e))}}
 useEffect(()=>{if(bootVersion&&pendingState.current)run()},[bootVersion]);
 useEffect(()=>{try{const p=JSON.parse(localStorage.getItem('mc-project')||'null');if(validateProject(p))setProject(p)}catch{}},[]);
 useEffect(()=>{if(!room)localStorage.setItem('mc-project',JSON.stringify(project))},[project,room]);

 const highlightedCode=useMemo(()=>highlight(currentCode),[currentCode]);
 const highlightRef=useRef<HTMLPreElement>(null);
 const canvas=useRef<HTMLCanvasElement>(null),editor=useRef<HTMLTextAreaElement>(null),numbers=useRef<HTMLPreElement>(null),worker=useRef<Worker|null>(null),frame=useRef<HTMLIFrameElement|null>(null),cleanup=useRef<(()=>void)|null>(null),timer=useRef<any>(null),watchdog=useRef<any>(null),client=useRef(''),revision=useRef(0),keys=useRef(new Set<string>()),running=useRef(false),busy=useRef(false),generation=useRef(0),lastTick=useRef(0),latest=useRef<any>({});

 const [inspectorView,setInspectorView]=useState('inspector');
 const [runtimeLanguage,setRuntimeLanguage]=useState<Language>('javascript');
 const [dependencies,setDependencies]=useState<Dependency[]>([]),[terminalInput,setTerminalInput]=useState(''),[terminalBusy,setTerminalBusy]=useState(false),[waitingInput,setWaitingInput]=useState(false),[timelineTick,setTimelineTick]=useState(0),[seekIndex,setSeekIndex]=useState<number|null>(null);
 const historyFrames=useRef<{t:number;state:GameState}[]>([]),restoring=useRef(false),historyClock=useRef(0),lastFrameAt=useRef(0),commandTimer=useRef<any>(null);
 const collab=useCollaboration(room,activePath,editor,p=>openFile(p,true)),assetStore=useAssets(room);
 function sendRuntime(d:any){worker.current?.postMessage(d);frame.current?.contentWindow?.postMessage({...d,multiCheat:true},location.origin)}
 function pause(){running.current=false;keys.current.clear();clearTimeout(watchdog.current);setStatus('paused');setFps(0)}
 function resume(){if(!worker.current&&!frame.current){run();return}if(terminalBusy||restoring.current)return;running.current=true;lastTick.current=performance.now();lastFrameAt.current=performance.now();setSeekIndex(null);setStatus('running')}
 function restoreState(value:GameState,index:number|null=null){
  if(!owner||(!worker.current&&!frame.current)){notify('먼저 Run으로 런타임을 시작하세요.');return}
  if(restoring.current||terminalBusy)return;
  try{parseState(value)}catch(e){notify(String(e));return}
  pause();restoring.current=true;setSeekIndex(index);if(index!==null)historyFrames.current=historyFrames.current.slice(0,index+1);
  sendRuntime({type:'restore',value});
  commandTimer.current=setTimeout(()=>{log('상태 복원 시간 초과','error');stop('error')},5000);
 }
 async function terminalSend(){
  if(!terminalInput.trim()||!owner)return;
  if(!worker.current&&!frame.current){notify('먼저 Run을 누르세요.');return}
  const input=terminalInput;setTerminalInput('');
  if(input.startsWith('/stdin ')||waitingInput){sendRuntime({type:'stdin',value:input.replace(/^\/stdin /,'')});setWaitingInput(false);if(waitingInput){commandTimer.current=setTimeout(()=>{log('터미널 응답 시간 초과','error');stop('error')},30000)}return}
  if(terminalBusy)return;pause();setTerminalBusy(true);log('> '+input);
  sendRuntime({type:'terminal',value:input});
  commandTimer.current=setTimeout(()=>{log('터미널 응답 시간 초과','error');stop('error')},30000);
 }
 useEffect(()=>{try{const p=JSON.parse(localStorage.getItem('mc-packages')||'[]');if(Array.isArray(p)&&p.length<=30)setDependencies(p)}catch{}},[]);
 useEffect(()=>{if(!room)localStorage.setItem('mc-packages',JSON.stringify(dependencies))},[dependencies,room]);

 latest.current={metrics,project,activePath,role,hitboxes,language,files,state,logs,room,owner,status,dependencies,runtimeLanguage,assets:assetStore.assets};
 function notify(s:string){setToast(s);setTimeout(()=>setToast(''),3500)}
 function log(message:string,kind='info'){setLogs(old=>[...old.slice(-29),{time:new Date().toLocaleTimeString('en-GB'),message:String(message).slice(0,500),kind}])}
 function stop(next='ready'){historyFrames.current=[];historyClock.current=0;setSeekIndex(null);setTimelineTick(0);clearTimeout(commandTimer.current);setTerminalBusy(false);setWaitingInput(false);restoring.current=false;generation.current++;running.current=false;busy.current=false;worker.current?.terminate();worker.current=null;cleanup.current?.();cleanup.current=null;frame.current?.remove();frame.current=null;clearTimeout(watchdog.current);setStatus(next);setFps(0)}
 function accept(s:unknown){try{const parsed=parseState(s);setState(parsed);if(running.current&&!restoring.current){const now=performance.now();historyClock.current+=(now-lastFrameAt.current)/1000;lastFrameAt.current=now;const t=historyClock.current;historyFrames.current.push({t,state:structuredClone(parsed)});historyFrames.current=historyFrames.current.filter(f=>t-f.t<=10).slice(-301);setTimelineTick(v=>v+1)}busy.current=false;clearTimeout(watchdog.current)}catch(e){log(String(e),'error');stop('error')}}
 async function run(){
 if(!latest.current.owner)return;
 stop('loading');historyFrames.current=[];historyClock.current=0;setSeekIndex(null);setTimelineTick(0);const g=generation.current;
 const {language:lang,files:code}=latest.current as {language:Language;files:typeof examples};
 setRuntimeLanguage(lang);
 const runtimeFiles=sourceFiles(code,latest.current.project),entry=latest.current.project.entries[lang],runtimeCode=runtimeFiles[entry];
 log(names[lang]+' · '+entry+' 실행');
 function receive(d:any){
 if(g!==generation.current)return;
 if(d.type==='state'&&!restoring.current)accept(d.value);
 if(d.type==='restored'){clearTimeout(commandTimer.current);restoring.current=false;accept(d.value);const frames=historyFrames.current;historyClock.current=frames.at(-1)?.t||0;setTimelineTick(v=>v+1);log('게임 상태 복원 완료','success')}
 if(d.type==='command-error'){restoring.current=false;setTerminalBusy(false);clearTimeout(commandTimer.current);log(d.value,'error');notify('명령 실패 · 터미널 로그를 확인하세요.')}
 if(d.type==='command-done'){setTerminalBusy(false);clearTimeout(commandTimer.current)}
 if(d.type==='input-request'){setWaitingInput(true);clearTimeout(commandTimer.current);log(d.value)}

 if(d.type==='log')log(d.value);
 if(d.type==='error'){pendingState.current=null;log(d.value,'error');stop('error')}
 if(d.type==='metrics')setMetrics(d.value);
 if(d.type==='ready'&&pendingState.current){clearTimeout(watchdog.current);running.current=false;setStatus('paused');restoring.current=true;sendRuntime({type:'restore',value:pendingState.current});pendingState.current=null;return}
 if(d.type==='ready'){clearTimeout(watchdog.current);running.current=true;lastTick.current=performance.now();lastFrameAt.current=performance.now();setStatus('running');log('게임 루프 시작 · 캔버스를 클릭하고 WASD로 이동하세요.','success')}
 }
 watchdog.current=setTimeout(()=>{log('런타임 응답 시간 초과. CDN 연결을 확인하고 다시 실행하세요.','error');stop('error')},180000);
 if(lang==='java'){
 const el=document.createElement('iframe');el.hidden=true;el.title='Java runtime';el.src='./java-runtime.html';el.setAttribute('sandbox','allow-scripts allow-same-origin');frame.current=el;
 const listener=(e:MessageEvent)=>{if(e.source!==el.contentWindow||e.origin!==location.origin||!e.data?.multiCheat)return;if(e.data.type==='loaded')el.contentWindow?.postMessage({multiCheat:true,type:'start',code:runtimeCode,files:runtimeFiles,entry,seed:latest.current.project.seed,assets:Object.fromEntries(latest.current.assets.map((a:any)=>['assets/'+a.name,new URL(a.url,location.href).href]))},location.origin);else receive(e.data)};
 window.addEventListener('message',listener);cleanup.current=()=>window.removeEventListener('message',listener);document.body.appendChild(el);
 }else{
 const w=new Worker('./runtime-worker.js');worker.current=w;w.onmessage=e=>receive(e.data);w.onerror=e=>{log(e.message,'error');stop('error')};w.postMessage({type:'start',language:lang,code:runtimeCode,files:runtimeFiles,entry,seed:latest.current.project.seed,packages:latest.current.dependencies,assets:Object.fromEntries(latest.current.assets.map((a:any)=>['assets/'+a.name,new URL(a.url,location.href).href]))});
 }
 }
 useEffect(()=>{
 client.current=crypto.randomUUID();
 try{const saved=JSON.parse(localStorage.getItem('multi-cheat-draft')||'null');if(cleanCode(saved))setFiles(migrateExamples(saved))}catch{}
 const id=new URL(location.href).searchParams.get('room');if(id)join(id);
 const loop=setInterval(()=>{
 if(!running.current||busy.current||!latest.current.owner)return;
 const now=performance.now(),dt=Math.min(.05,(now-lastTick.current)/1000);lastTick.current=now;busy.current=true;
 const k=keys.current,d={type:'input',keys:[...k],mouse:pointer.current,dx:Number(k.has('d')||k.has('ArrowRight'))-Number(k.has('a')||k.has('ArrowLeft')),dy:Number(k.has('s')||k.has('ArrowDown'))-Number(k.has('w')||k.has('ArrowUp')),dt};
 worker.current?.postMessage(d);frame.current?.contentWindow?.postMessage({...d,multiCheat:true},location.origin);
 setFps(Math.min(60,Math.round(1/Math.max(dt,.001))));
 watchdog.current=setTimeout(()=>{log('코드가 응답하지 않아 실행을 중단했습니다.','error');stop('error')},4000);
 },1000/30);
 const blur=()=>keys.current.clear();window.addEventListener('blur',blur);
 return()=>{clearInterval(loop);window.removeEventListener('blur',blur);stop()};
 },[]);
 useEffect(()=>{if(!room)localStorage.setItem('multi-cheat-draft',JSON.stringify(files))},[files,room]);
 useEffect(()=>{if(auto&&owner){clearTimeout(timer.current);timer.current=setTimeout(run,1200)}return()=>clearTimeout(timer.current)},[files,project,auto,owner]);
 useEffect(()=>{
 if(!room)return;let cancelled=false,inFlight=false;
 const sync=async()=>{
 if(inFlight)return;inFlight=true;const current=latest.current;
 try{
 if(current.owner){
 const r=await api({action:'save',id:room,client:client.current,revision:revision.current,payload:{project:current.project,language:current.language,files:current.files,state:current.state,logs:current.logs,status:current.status,dependencies:current.dependencies,runtimeLanguage:current.runtimeLanguage,metrics:current.metrics}});
 if(cancelled)return;revision.current=r.revision;setConnection('클라우드 저장됨');
 }else{
 const r=await fetch('./api/rooms?id='+room).then(check);
 if(cancelled)return;revision.current=r.revision;applyPayload(r.payload);setConnection(r.lease<Date.now()?'진행자 연결 종료':'실시간 관전 중');
 }
 }catch(e:any){if(!cancelled){setConnection('연결 재확인 중');if(e.status===409){stop();setOwner(false);log('다른 참가자가 편집 권한을 가지고 있습니다.','info')}}}
 finally{inFlight=false}};
 const t=setInterval(sync,1000);return()=>{cancelled=true;clearInterval(t)};
 },[room]);
 useEffect(()=>{let raf=0,last=0;const draw=(time:number)=>{if(canvas.current&&time-last>30){const t0=performance.now();renderScene(canvas.current,latest.current.state,time,latest.current.assets,latest.current.hitboxes);if(Math.floor(time/250)!==Math.floor(last/250))setRenderMs(performance.now()-t0);last=time}raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);return()=>cancelAnimationFrame(raf)},[]);
 async function check(r:Response){const data:any=await r.json();if(!r.ok){const e:any=new Error(data.error||'편집 권한을 가져올 수 없습니다.');e.status=r.status;throw e}return data}
 async function api(body:any){return check(await fetch('./api/rooms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}))}
 function applyPayload(p:any){if(p.metrics&&Number.isFinite(p.metrics.tickMs)&&Number.isFinite(p.metrics.uptimeMs)&&(p.metrics.heapBytes===null||Number.isFinite(p.metrics.heapBytes)))setMetrics(p.metrics);if(validateProject(p.project))setProject(p.project);if((p.runtimeLanguage||p.language) in examples)setRuntimeLanguage(p.runtimeLanguage||p.language);if(Array.isArray(p.dependencies))setDependencies(p.dependencies);if(cleanCode(p.files))setFiles(migrateExamples(p.files));if(p.state){try{setState(parseState(p.state))}catch{}}if(Array.isArray(p.logs))setLogs(p.logs.slice(-100));setStatus(p.status||'ready')}
 async function createRoom(){try{stop('ready');const data=await api({action:'create',client:client.current,payload:{project:latest.current.project,files:latest.current.files,language:latest.current.language,state:initialState,logs:[],status:'ready',dependencies:latest.current.dependencies}});setRoom(data.id);setOwner(true);setRole('edit');revision.current=0;setState(initialState);setLogs([]);setMetrics({tickMs:0,uptimeMs:0,heapBytes:null});setConnection('클라우드 연결됨');history.replaceState(null,'','?room='+data.id);setModal('');notify('방이 만들어졌습니다. 링크를 공유하세요.')}catch(e){notify(String(e))}}
 async function join(input:string){const id=input.trim().includes('?')?new URL(input.trim()).searchParams.get('room'):input.trim();if(!id)return;try{const data=await fetch('./api/rooms?id='+encodeURIComponent(id)).then(check);stop();setOwner(false);setRole('spectate');setAuto(false);setRoom(id);revision.current=data.revision;applyPayload(data.payload);setConnection('실시간 관전 중');history.replaceState(null,'','?room='+id);setModal('')}catch(e){notify(String(e))}}
 async function claim(){try{await api({action:'claim',id:room,client:client.current});setOwner(true);setRole('edit');setStatus('ready');notify('편집 권한을 받았습니다. 실행을 눌러 시작하세요.')}catch(e){notify('진행자가 연결되어 있습니다. 연결 종료 후 15초 뒤 다시 시도하세요.')}}
 async function share(){if(!room){setModal('room');return}try{await navigator.clipboard.writeText(location.href);setCopied(true);setTimeout(()=>setCopied(false),2000)}catch{setJoinCode(location.href);setModal('share')}}
 function toggleExplorer(){if(window.innerWidth<=900)setMobileExplorer(v=>!v);else setExplorerOpen(v=>!v)}
 function changeLanguage(lang:Language){openFile(project.entries[lang]);setLanguage(lang)}
 function download(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([currentCode],{type:'text/plain'}));a.download=activePath.split('/').at(-1)!;a.click();URL.revokeObjectURL(a.href)}
 function key(e:React.KeyboardEvent,down:boolean){if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(down)keys.current.add(e.key);else keys.current.delete(e.key)}}
 const statusText:any={ready:'실행 준비',loading:'런타임 준비 중',running:'실행 중',paused:'일시 정지',error:'실행 오류'};
 return <div className={'studio '+(!explorerOpen?'explorer-collapsed':'')+(mobileExplorer?' mobile-explorer-open':'')}>
 <header className="titlebar">
   <a className="brand" href="./"><Layers size={19}/><strong>multi cheat</strong><span>Web Collaborative Coding IDE</span></a>
   <div className="title-actions"><Collaborators collab={collab}/><button className="room-code" onClick={()=>setModal('room')}>{room?'#ROOM-'+room.slice(0,8).toUpperCase():'LOCAL WORKSPACE'}</button><i/><button onClick={()=>setModal('github')}><GitBranch size={14}/>GitHub 연동</button><i/><button aria-label="사용 가이드" title="사용 가이드" onClick={()=>setModal('guide')}><BookOpen size={15}/></button><button className="avatar" aria-label="방 관리" onClick={()=>setModal('room')}>MC</button></div>
 </header>
 <div className="commandbar">
  <div className="menubar"><button aria-label="파일 탐색기 표시" title="파일 탐색기 표시" onClick={toggleExplorer}><PanelLeft size={16}/></button><button onClick={()=>setModal('room')}>File</button><button onClick={toggleExplorer}>View</button><button onClick={()=>setModal('guide')}>Help</button></div>
  <div className="execution-controls"><label htmlFor="language">Language:</label><div className="select-wrap"><select id="language" aria-label="언어 선택" value={language} onChange={e=>changeLanguage(e.target.value as Language)}><option value="javascript">JavaScript</option><option value="python">Python</option><option value="java">Java</option></select><ChevronDown size={12}/></div><button className="run" aria-label="실행" disabled={!owner||status==='loading'} onClick={run}><Play size={13} fill="currentColor"/>Run</button><button className="stop" aria-label="실행 중지" disabled={!owner} title="실행 중지" onClick={()=>stop()}><Square size={13}/></button><label className={'auto '+(auto?'enabled':'')}><input type="checkbox" checked={auto} disabled={!canEdit} onChange={e=>setAuto(e.target.checked)}/><Radio size={14}/>Real-time Play</label></div>
  <div className="command-right"><select aria-label="역할 선택" value={role} onChange={e=>changeRole(e.target.value as any)}><option value="edit">편집</option><option value="play">플레이</option><option value="spectate">관전</option></select><button aria-label="방 생성 / 입장" onClick={()=>setModal('room')}><Plus size={14}/><span>방 생성 / 입장</span></button><button aria-label="방 공유" onClick={share}>{copied?<Check size={14}/>:<Share2 size={14}/>}<span>{copied?'복사됨':'공유'}</span></button></div>
 </div>
 <main className="workbench">
  <nav className="activity-bar" aria-label="작업 도구"><button className={explorerOpen?'active':''} aria-label="파일 탐색기" title="파일 탐색기" onClick={toggleExplorer}><Files size={21}/></button><button className={searchOpen?'active':''} aria-label="파일 검색" title="파일 검색" onClick={()=>{setExplorerOpen(true);if(window.innerWidth<=900)setMobileExplorer(true);setSearchOpen(!searchOpen)}}><Search size={21}/></button><a href="https://github.com/chsh3462-byte/multi-cheat" target="_blank" rel="noreferrer" title="GitHub 소스"><GitBranch size={21}/></a><button aria-label="게임 실행" title="게임 실행" onClick={run} disabled={!owner||status==='loading'}><Play size={21}/></button><button aria-label="JSON 상태 보기" title="JSON 상태 보기" onClick={()=>setModal('state')}><Braces size={21}/></button><div className="activity-bottom"><button title="방 관리" aria-label="방 관리" onClick={()=>setModal('room')}><CircleUserRound size={20}/></button><button title="패키지 관리자" aria-label="패키지 관리자" onClick={()=>setModal('packages')}><Settings2 size={20}/></button></div></nav>
  <aside className="explorer">
   <div className="section-heading">EXPLORER<button title="방 생성 / 입장" aria-label="방 생성 / 입장" onClick={()=>setModal('room')}><Plus size={14}/></button></div>
   {searchOpen&&<div className="file-search"><Search size={13}/><input autoFocus aria-label="파일 이름 검색" placeholder="파일 이름 검색…" value={search} onChange={e=>setSearch(e.target.value)}/></div>}
   <div className="tree-root"><ChevronDown size={13}/>{room?'ROOM-'+room.slice(0,8).toUpperCase():'MULTI-CHEAT'}<span>{room?'SHARED':'LOCAL'}</span></div>
   <div className="tree-folder"><ChevronDown size={13}/><FolderOpen size={14}/><span>src</span></div>
   <div className="file-list">{(Object.keys(examples) as Language[]).filter(l=>fileNames[l].toLowerCase().includes(search.toLowerCase())).map(l=><button key={l} className={language===l?'active':''} onClick={()=>changeLanguage(l)}><span className={'language-icon '+l}>{l==='python'?'Py':l==='java'?'J':'JS'}</span>{fileNames[l]}{collab.peers.filter(p=>p.file===fileNames[l]).map(p=><span key={p.id} className="file-presence" style={{color:peerColor(p.id)}} title={p.name+" · line "+p.line}>{p.name.slice(0,2)}:{p.line}</span>)}{language===l&&<span className="file-mark">●</span>}</button>)}</div>
   <button className="tree-document" onClick={()=>setModal('state')}><Braces size={14}/>game-state.json</button>
   <button className="tree-document" onClick={()=>setModal('guide')}><BookOpen size={14}/>README.md</button>
   <ProjectFiles filter={search} project={project} paths={Object.keys(allSources)} active={activePath} language={language} disabled={!canEdit} onOpen={openFile} onAdd={addFile} onDelete={p=>{const extra={...project.extra};delete extra[p];setProject({...project,extra});if(activePath===p)setActivePath(project.entries[language])}} onEntry={p=>setProject({...project,entries:{...project.entries,[language]:p}})} onTemplate={starter}/><AssetManager room={room} client={client.current} owner={owner} {...assetStore} notify={notify} applySprite={p=>restoreState({...latest.current.state,sprite:p})}/><div className="explorer-spacer"/>
   {room&&!owner&&<button className="claim" onClick={claim}><Lock size={13}/>편집 권한 받기</button>}
   <div className="room-presence"><span className={'presence-icon '+(room?'online':'')}/><div><b>{room?(owner?'진행자로 연결됨':'관전자로 연결됨'):'개인 작업 공간'}</b><span>{connection}</span></div></div>
   <details className="outline" open><summary>OUTLINE</summary><div><span className="symbol">ƒ</span>reset()</div><div><span className="symbol">ƒ</span>step(dx, dy, dt)</div><div><span className="symbol">ƒ</span>snapshot()</div></details>
  </aside>
  <section className="editor-panel" aria-label="소스 코드">
   <div className="file-tabs">{Object.keys(allSources).map(path=><button key={path} className={activePath===path?"file-active":""} onClick={()=>openFile(path)}><span className={"language-icon "+fileLanguage(path)}>{fileLanguage(path)==="python"?"Py":fileLanguage(path)==="java"?"J":"JS"}</span>{path}{collab.peers.filter(p=>p.file===path).map(p=><span key={p.id} title={p.name+" · line "+p.line} style={{color:peerColor(p.id),fontSize:10}}>{p.name.slice(0,2)}:{p.line}</span>)}</button>)}<div className="editor-actions"><button aria-label="현재 코드 다운로드" title="현재 코드 다운로드" onClick={download}><Download size={14}/></button><button aria-label="실행" title="실행 · Ctrl+Enter" disabled={!owner||status==='loading'} onClick={run}><Play size={14}/></button><button aria-label="실행 중지" title="실행 중지" disabled={!owner} onClick={()=>stop()}><Square size={13}/></button></div></div>
   <div className="breadcrumbs"><span>src</span><ChevronRight size={12}/><span className={'language-icon '+language}>{language==='python'?'Py':language==='java'?'J':'JS'}</span><span>{activePath}</span><ChevronRight size={12}/><span className="symbol">ƒ</span><span>step</span></div>
   <div className="code-area"><pre ref={numbers} className="line-numbers" aria-hidden="true">{currentCode.split('\n').map((_,i)=>i+1).join('\n')}</pre><div className="code-surface"><pre ref={highlightRef} className="syntax-layer" aria-hidden="true"><code>{highlightedCode}{'\n'}</code></pre><textarea ref={editor} aria-label="코드 에디터" maxLength={40000} spellCheck={false} readOnly={!canEdit} value={currentCode} onClick={()=>collab.cursor()} onKeyUp={()=>collab.cursor()} onSelect={()=>collab.cursor()} onScroll={e=>{collab.cursor();if(numbers.current)numbers.current.scrollTop=e.currentTarget.scrollTop;if(highlightRef.current){highlightRef.current.scrollTop=e.currentTarget.scrollTop;highlightRef.current.scrollLeft=e.currentTarget.scrollLeft}}} onChange={e=>{collab.setFollow('');updateCode(e.target.value);collab.cursor()}} onKeyDown={e=>{if(e.key==='Tab'&&canEdit){e.preventDefault();const el=e.currentTarget,a=el.selectionStart,b=el.selectionEnd;updateCode(currentCode.slice(0,a)+'    '+currentCode.slice(b));requestAnimationFrame(()=>{el.selectionStart=el.selectionEnd=a+4})}if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}}}/><RemoteCursors peers={collab.peers} file={activePath} editor={editor}/></div><div className="minimap" aria-hidden="true"><pre>{highlightedCode}</pre><span/></div></div>
   <div className="editor-foot"><span>{canEdit?'Editing':'Read only'}<i/>UTF-8</span><span>Ctrl + Enter to run</span></div>
   <section className="console"><div className="bottom-tabs"><button className={tab==='console'?'selected':''} onClick={()=>setTab('console')}>TERMINAL</button><button className={tab==='logs'?'selected':''} onClick={()=>setTab('logs')}>LOGS <span>{logs.length}</span></button><button className={tab==='chat'?'selected':''} onClick={()=>setTab('chat')}>CHAT <span>{collab.peers.length}</span></button><div className="tab-tools"><button aria-label="콘솔 지우기" title="콘솔 지우기" onClick={()=>setLogs([])} disabled={!owner}><Trash2 size={13}/></button><button title="실행 가이드" aria-label="실행 가이드" onClick={()=>setModal('guide')}><MoreHorizontal size={16}/></button></div></div>{tab==='chat'?<Chat room={room} collab={collab}/>:<><div className="log-list" role="log"><div className="terminal-intro"><span className="terminal-prompt">multi-cheat</span><span> ~/src</span><br/><span className="terminal-command">$ run {project.entries[language]}</span><small>{language==='python'?'Python · Pyodide WebAssembly':language==='java'?'Java 21 · CheerpJ JVM':'JavaScript · Web Worker'}</small></div>{logs.length?logs.filter(l=>tab==='console'||l.kind!=='info').map((l,i)=><div className={'log '+l.kind} key={i}><time>{l.time}</time><span>{l.message}</span></div>):<div className="empty-log">Ready. Run을 눌러 게임을 시작하세요.</div>}<div className="terminal-cursor">▌</div></div><form className="terminal-entry" onSubmit={e=>{e.preventDefault();terminalSend()}}><span>{waitingInput?'stdin ›':language==='python'?'>>>\u00a0':'›'}</span><input aria-label="터미널 입력" value={terminalInput} disabled={!owner||(terminalBusy&&!waitingInput)} onChange={e=>setTerminalInput(e.target.value)} placeholder={waitingInput?'프로그램에 보낼 입력':language==='java'?'speed 240 / hp 3 / 메시지':'REPL 명령 · /stdin 입력값'}/><button disabled={!owner||(terminalBusy&&!waitingInput)}>전송</button></form></>}</section>
  </section>
  <section className="preview-panel" aria-label="실시간 게임과 상태">
   <div className="live-game">
    <div className="game-heading"><span><Gamepad2 size={15}/>REAL-TIME GAME VIEW</span><div><span className={'runtime-state '+status}><span className="status-dot"/>{statusText[status]}</span><button aria-label="게임 재시작" title="게임 재시작" onClick={run} disabled={!owner||status==='loading'}><RotateCcw size={13}/></button><button aria-label="게임 전체 화면" title="게임 전체 화면" onClick={()=>canvas.current?.requestFullscreen().catch(()=>notify('전체 화면을 사용할 수 없습니다.'))}><Maximize2 size={13}/></button></div></div>
    <div className="game-hud"><span>SAMPLE <i/> <b>COIN COLLECTOR</b></span><span>SCORE: <strong>{String(state.score).padStart(3,'0')}</strong><i/> TICK: <strong>{status==='running'?(owner?fps:'REMOTE'):0}</strong></span></div>
    <div className="scene-viewport"><canvas ref={canvas} tabIndex={0} aria-label="게임 캔버스. WASD 또는 클릭으로 이동" onPointerDown={e=>{const el=e.currentTarget;el.setPointerCapture(e.pointerId);pointer.current={...canvasToWorld(el,e.clientX,e.clientY),down:true};el.focus()}} onPointerMove={e=>{pointer.current={...canvasToWorld(e.currentTarget,e.clientX,e.clientY),down:pointer.current.down}}} onPointerUp={()=>pointer.current.down=false} onPointerCancel={()=>pointer.current.down=false} onKeyDown={e=>key(e,true)} onKeyUp={e=>key(e,false)} onBlur={()=>keys.current.clear()}/>
     <div className="world-hud">HP {state.hp} · SCORE {state.score} · COINS {state.coins.length}</div>
     <div className="touch-controls">{[['w',ArrowUp],['a',ArrowLeft],['s',ArrowDown],['d',ArrowRight]].map(([k,Icon]:any)=><button key={k} className={'key-'+k+(keys.current.has(k)?' pressed':'')} aria-label={k+' 이동'} disabled={!owner} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.current.add(k)}} onPointerUp={()=>keys.current.delete(k)} onPointerCancel={()=>keys.current.delete(k)}><span>{k.toUpperCase()}</span><Icon size={12}/></button>)}</div>
     {status==='ready'&&<button className="scene-start" onClick={run} disabled={!owner}><Play size={15} fill="currentColor"/>{owner?'Run preview':'진행자의 실행을 기다리는 중'}</button>}
     {status==='loading'&&<div className="loading-overlay"><span className="spinner"/><b>{names[language]} 런타임 준비 중</b><span>첫 실행에는 런타임을 다운로드합니다.</span><button onClick={()=>stop()}>취소</button></div>}
    </div>
    <div className="preview-tools"><label><input type="checkbox" checked={hitboxes} onChange={e=>setHitboxes(e.target.checked)}/>히트박스</label><label>속도 <input aria-label="속도 튜닝" type="range" min="30" max="480" step="10" value={state.speed} disabled={!owner||!['running','paused'].includes(status)||terminalBusy} onChange={e=>restoreState({...state,speed:Number(e.target.value)})}/>{Math.round(state.speed)}</label><label>Seed <input aria-label="난수 시드" type="number" min="0" max="4294967295" value={project.seed} disabled={!canEdit} onChange={e=>{const seed=Number(e.target.value);if(Number.isInteger(seed)&&seed>=0&&seed<=4294967295)setProject({...project,seed})}}/></label></div><div className="checkpoint-bar"><span>CHECKPOINT</span><select aria-label="체크포인트 슬롯" value={slot} onChange={e=>setSlot(Number(e.target.value))}><option value={1}>슬롯 1</option><option value={2}>슬롯 2</option><option value={3}>슬롯 3</option></select><button disabled={!owner||terminalBusy||status==='loading'} onClick={saveCheckpoint}>퀵 세이브</button><button disabled={!owner||terminalBusy||status==='loading'} onClick={loadCheckpoint}>롤백</button></div>
    <div className="timeline-bar"><button aria-label="한 프레임 되감기" disabled={!owner||historyFrames.current.length<2||terminalBusy} onClick={()=>{const i=Math.max(0,historyFrames.current.length-2);restoreState(historyFrames.current[i].state,i)}}>↶</button><button aria-label={status==='running'?'일시 정지':'계속 재생'} disabled={!owner||status==='loading'||terminalBusy} onClick={()=>status==='running'?pause():resume()}>{status==='running'?'Ⅱ':'▶'}</button><input type="range" aria-label="게임 타임라인" min={0} max={Math.max(0,historyFrames.current.length-1)} value={Math.max(0,Math.min(seekIndex??historyFrames.current.length-1,Math.max(0,historyFrames.current.length-1)))} disabled={!owner||historyFrames.current.length<2||terminalBusy} onChange={e=>{const i=Number(e.target.value);if(historyFrames.current[i])restoreState(historyFrames.current[i].state,i)}}/><span>{historyFrames.current.length?((historyFrames.current.at(-1)!.t-historyFrames.current[0].t).toFixed(1)):'0.0'}s / 10s</span><small>되감으면 이후 기록 분기</small></div>
    <div className="input-strip"><span>USER INPUT: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>화면 클릭 후 이동 · 벽을 피해 코어를 수집하세요</span></div>
   </div>
   <div className="telemetry">
    <section className="json-panel"><div className="bottom-tabs"><button className={inspectorView==='inspector'?'selected':''} onClick={()=>setInspectorView('inspector')}>INSPECTOR</button><button className={inspectorView==='json'?'selected':''} onClick={()=>setInspectorView('json')}>JSON STATE</button><button aria-label="JSON 상태 확대" title="JSON 상태 확대" onClick={()=>setModal('state')}><Maximize2 size={12}/></button></div>{inspectorView==='json'?<pre className="state-json">{highlight(JSON.stringify(state,null,2))}</pre>:<Inspector state={state} disabled={!owner||!['running','paused'].includes(status)||terminalBusy} apply={restoreState}/>}</section>
    <section className="loop-panel"><div className="bottom-tabs"><span className="selected">GAME LOOP <Activity size={12}/></span></div><div className="loop-data"><div><span>runtime</span><b className={status==='running'?'good':''}>{status==='running'?'running':status}</b></div><div><span>language</span><b>{names[runtimeLanguage]}</b></div><div><span>tick rate</span><b>{owner?fps:'remote'}<em>{owner?' / s':''}</em></b></div><div><span>tick compute</span><b>{metrics.tickMs.toFixed(2)} ms</b></div><div><span>runtime elapsed</span><b>{(metrics.uptimeMs/1000).toFixed(1)} s</b></div><div><span>{runtimeLanguage==='python'?'WASM allocated':'memory'}</span><b>{metrics.heapBytes===null?'측정 불가':(metrics.heapBytes/1048576).toFixed(1)+' MiB'}</b></div><div><span>render frame</span><b>{renderMs.toFixed(2)} ms</b></div><div><span>state size</span><b>{new TextEncoder().encode(JSON.stringify(state)).length} B</b></div><div><span>renderer</span><b>Canvas 2D</b></div><div><span>room sync</span><b>{room?'1,000 ms':'local'}</b></div><div><span>control</span><b>{owner?'editor':'spectator'}</b></div><div className="loop-trace"><span className={status==='running'?'good':''}>●</span> input → step → state → render</div></div></section>
   </div>
  </section>
 </main>
 <footer className="statusbar"><span className="remote-icon"><Code2 size={13}/></span><span><GitBranch size={12}/>main</span><span className="status-connection"><span className={'status-dot '+(room?'':'muted')}/>{connection}</span><span className="status-spacer"/><span>{names[language]}</span><span>UTF-8</span><span>Canvas 2D</span><button onClick={()=>setModal('guide')}>Built with Pyodide & CheerpJ</button></footer>
 {toast&&<div className="toast" role="status">{toast}</div>}
 {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal('')}}><section className={'modal '+(modal==='state'?'state-modal':'')}><button className="modal-close icon-button" aria-label="닫기" onClick={()=>setModal('')}><X size={20}/></button>{modal==='github'?<GitHubProject room={room} files={allSources} onImport={importFiles} disabled={!canEdit}/>:modal==='packages'?<Packages items={dependencies} onChange={v=>{if(canEdit)setDependencies(v);else notify('진행자만 패키지를 변경할 수 있습니다.')}}/>:modal==='state'?<><div className="eyebrow">LIVE INSPECTOR</div><h2>Game state</h2><pre>{highlight(JSON.stringify(state,null,2))}</pre></>:modal==='guide'?<><div className="eyebrow">QUICK START</div><h2>코드와 플레이를 한 화면에서.</h2><ol><li>파일이나 언어를 선택하고 <b>Run</b>을 누르세요.</li><li>캔버스를 클릭하고 WASD 또는 방향키로 이동하세요.</li><li>SPEED, POINTS, 충돌 코드를 바꿔 규칙을 실험하세요.</li><li>Real-time Play를 켜면 코드 수정 1.2초 뒤 자동 실행됩니다.</li><li>TERMINAL에 Python/JS 명령을 입력하거나 CHAT으로 협업하세요. 실행 중 명령 입력은 게임을 일시 정지합니다.</li><li>인스펙터에서 값을 바꾸고 Enter를 누르세요. 타임라인에서 최근 10초를 복원할 수 있습니다.</li><li>기존 코드에 restore가 없다면 GitHub examples의 restore 함수를 추가하세요.</li><li>방을 만들어 링크를 공유하세요. 참가자는 약 1초 간격으로 코드와 게임 상태를 받습니다.</li></ol><p>게임 좌표는 576×384입니다. 캔버스는 코드가 출력한 플레이어·코인·벽·스프라이트를 그립니다. 마우스를 누르거나 WASD로 움직이고 히트박스 토글로 충돌 범위를 확인하세요.</p><p>진행자가 브라우저를 닫은 뒤 15초가 지나면 다른 참가자가 편집 권한을 받을 수 있습니다. 공유 코드는 자동 실행하지 않습니다.</p><p>Python·Java 첫 실행에는 다운로드 시간이 필요합니다. Java의 public 클래스 이름은 진입점 파일 이름과 일치해야 합니다. reset(), step(dx,dy,dt), snapshot(), restore() 브릿지를 유지하세요.</p><p>방 링크는 접근 키입니다. 비밀 코드는 공유 방에 넣지 마세요.</p></>:<><div className="eyebrow">WORKSPACE</div><h2>{modal==='share'?'방 링크 복사':'함께 코딩할 방을 만드세요.'}</h2><p>방마다 코드, 게임 상태, 실행 로그가 독립적으로 저장됩니다.</p><button className="run wide" onClick={createRoom}><Plus size={16}/>현재 코드로 새 방 만들기</button><div className="divider">또는 기존 방에 입장</div><label className="field-label" htmlFor="room-input">방 코드 또는 공유 링크</label><input id="room-input" className="room-input" value={joinCode} onChange={e=>setJoinCode(e.target.value)} placeholder="공유받은 링크를 붙여넣으세요" onKeyDown={e=>e.key==='Enter'&&join(joinCode)}/><button className="wide" onClick={()=>join(joinCode)}>방 입장</button><small>링크를 아는 사람은 누구나 입장할 수 있습니다.</small></>}</section></div>}
 </div>
}
