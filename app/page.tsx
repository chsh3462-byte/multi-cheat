'use client';
import {useEffect,useMemo,useRef,useState} from 'react';
import {Play,Square,RotateCcw,Share2,Plus,Code2,Terminal,ChevronDown,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Copy,Check,FolderCode,Radio,Settings2,Download,BookOpen,Gamepad2,Maximize2,Wifi,Lock,FileCode2,X} from 'lucide-react';
import {renderScene} from '../lib/render-scene';
import {highlight} from '../components/code-highlight';
import {Files,Search,GitBranch,Layers,PanelLeft,ChevronRight,Shield,MoreHorizontal,Braces,Activity,FolderOpen,CircleUserRound,Trash2} from 'lucide-react';
import {examples,type Language} from '../lib/examples';
import {initialState,parseState,type GameState} from '../lib/protocol';
type Log={time:string;message:string;kind:string};
const fileNames={javascript:'game.js',python:'game.py',java:'Game.java'};
const names={javascript:'JavaScript',python:'Python',java:'Java'};
const cleanCode=(v:any):v is typeof examples=>v&&Object.keys(examples).every(k=>typeof v[k]==='string'&&v[k].length<40000);
export default function Home(){
 const [language,setLanguage]=useState<Language>('javascript'),[files,setFiles]=useState({...examples}),[state,setState]=useState<GameState>(initialState),[logs,setLogs]=useState<Log[]>([]),[status,setStatus]=useState('ready'),[auto,setAuto]=useState(false),[room,setRoom]=useState(''),[owner,setOwner]=useState(true),[connection,setConnection]=useState('로컬 연습'),[modal,setModal]=useState(''),[joinCode,setJoinCode]=useState(''),[toast,setToast]=useState(''),[tab,setTab]=useState('console'),[copied,setCopied]=useState(false),[fps,setFps]=useState(0);
 const [explorerOpen,setExplorerOpen]=useState(true),[searchOpen,setSearchOpen]=useState(false),[search,setSearch]=useState(''),[mobileExplorer,setMobileExplorer]=useState(false);
 const highlightedCode=useMemo(()=>highlight(files[language]),[files,language]);
 const highlightRef=useRef<HTMLPreElement>(null);
 const canvas=useRef<HTMLCanvasElement>(null),editor=useRef<HTMLTextAreaElement>(null),numbers=useRef<HTMLPreElement>(null),worker=useRef<Worker|null>(null),frame=useRef<HTMLIFrameElement|null>(null),cleanup=useRef<(()=>void)|null>(null),timer=useRef<any>(null),watchdog=useRef<any>(null),client=useRef(''),revision=useRef(0),keys=useRef(new Set<string>()),running=useRef(false),busy=useRef(false),generation=useRef(0),lastTick=useRef(0),latest=useRef<any>({});
 latest.current={language,files,state,logs,room,owner,status};
 function notify(s:string){setToast(s);setTimeout(()=>setToast(''),3500)}
 function log(message:string,kind='info'){setLogs(old=>[...old.slice(-29),{time:new Date().toLocaleTimeString('en-GB'),message:String(message).slice(0,500),kind}])}
 function stop(next='paused'){generation.current++;running.current=false;busy.current=false;worker.current?.terminate();worker.current=null;cleanup.current?.();cleanup.current=null;frame.current?.remove();frame.current=null;clearTimeout(watchdog.current);setStatus(next);setFps(0)}
 function accept(s:unknown){try{setState(parseState(s));busy.current=false;clearTimeout(watchdog.current)}catch(e){log(String(e),'error');stop('error')}}
 async function run(){
 if(!latest.current.owner)return;
 stop('loading');const g=generation.current;
 const {language:lang,files:code}=latest.current as {language:Language;files:typeof examples};
 log(names[lang]+' · '+fileNames[lang]+' 실행');
 function receive(d:any){
 if(g!==generation.current)return;
 if(d.type==='state')accept(d.value);
 if(d.type==='log')log(d.value);
 if(d.type==='error'){log(d.value,'error');stop('error')}
 if(d.type==='ready'){clearTimeout(watchdog.current);running.current=true;lastTick.current=performance.now();setStatus('running');log('게임 루프 시작 · 캔버스를 클릭하고 WASD로 이동하세요.','success')}
 }
 watchdog.current=setTimeout(()=>{log('런타임 응답 시간 초과. CDN 연결을 확인하고 다시 실행하세요.','error');stop('error')},180000);
 if(lang==='java'){
 const el=document.createElement('iframe');el.hidden=true;el.title='Java runtime';el.src='./java-runtime.html';el.setAttribute('sandbox','allow-scripts allow-same-origin');frame.current=el;
 const listener=(e:MessageEvent)=>{if(e.source!==el.contentWindow||e.origin!==location.origin||!e.data?.multiCheat)return;if(e.data.type==='loaded')el.contentWindow?.postMessage({multiCheat:true,type:'start',code:code.java},location.origin);else receive(e.data)};
 window.addEventListener('message',listener);cleanup.current=()=>window.removeEventListener('message',listener);document.body.appendChild(el);
 }else{
 const w=new Worker('./runtime-worker.js');worker.current=w;w.onmessage=e=>receive(e.data);w.onerror=e=>{log(e.message,'error');stop('error')};w.postMessage({type:'start',language:lang,code:code[lang]});
 }
 }
 useEffect(()=>{
 client.current=crypto.randomUUID();
 try{const saved=JSON.parse(localStorage.getItem('multi-cheat-draft')||'null');if(cleanCode(saved))setFiles(saved)}catch{}
 const id=new URL(location.href).searchParams.get('room');if(id)join(id);
 const loop=setInterval(()=>{
 if(!running.current||busy.current||!latest.current.owner)return;
 const now=performance.now(),dt=Math.min(.05,(now-lastTick.current)/1000);lastTick.current=now;busy.current=true;
 const k=keys.current,d={type:'input',dx:Number(k.has('d')||k.has('ArrowRight'))-Number(k.has('a')||k.has('ArrowLeft')),dy:Number(k.has('s')||k.has('ArrowDown'))-Number(k.has('w')||k.has('ArrowUp')),dt};
 worker.current?.postMessage(d);frame.current?.contentWindow?.postMessage({...d,multiCheat:true},location.origin);
 setFps(Math.min(60,Math.round(1/Math.max(dt,.001))));
 watchdog.current=setTimeout(()=>{log('코드가 응답하지 않아 실행을 중단했습니다.','error');stop('error')},4000);
 },1000/30);
 const blur=()=>keys.current.clear();window.addEventListener('blur',blur);
 return()=>{clearInterval(loop);window.removeEventListener('blur',blur);stop()};
 },[]);
 useEffect(()=>{if(!room)localStorage.setItem('multi-cheat-draft',JSON.stringify(files))},[files,room]);
 useEffect(()=>{if(auto&&owner){clearTimeout(timer.current);timer.current=setTimeout(run,1200)}return()=>clearTimeout(timer.current)},[files,language,auto,owner]);
 useEffect(()=>{
 if(!room)return;let cancelled=false,inFlight=false;
 const sync=async()=>{
 if(inFlight)return;inFlight=true;const current=latest.current;
 try{
 if(current.owner){
 const r=await api({action:'save',id:room,client:client.current,revision:revision.current,payload:{language:current.language,files:current.files,state:current.state,logs:current.logs,status:current.status}});
 if(cancelled)return;revision.current=r.revision;setConnection('클라우드 저장됨');
 }else{
 const r=await fetch('./api/rooms?id='+room).then(check);
 if(cancelled)return;revision.current=r.revision;applyPayload(r.payload);setConnection(r.lease<Date.now()?'진행자 연결 종료':'실시간 관전 중');
 }
 }catch(e:any){if(!cancelled){setConnection('연결 재확인 중');if(e.status===409){stop();setOwner(false);log('다른 참가자가 편집 권한을 가지고 있습니다.','info')}}}
 finally{inFlight=false}};
 const t=setInterval(sync,1000);return()=>{cancelled=true;clearInterval(t)};
 },[room]);
 useEffect(()=>{let raf=0,last=0;const draw=(time:number)=>{if(canvas.current&&time-last>30){renderScene(canvas.current,latest.current.state,time);last=time}raf=requestAnimationFrame(draw)};raf=requestAnimationFrame(draw);return()=>cancelAnimationFrame(raf)},[]);
 async function check(r:Response){const data:any=await r.json();if(!r.ok){const e:any=new Error(data.error||'편집 권한을 가져올 수 없습니다.');e.status=r.status;throw e}return data}
 async function api(body:any){return check(await fetch('./api/rooms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}))}
 function applyPayload(p:any){if(cleanCode(p.files))setFiles(p.files);if(p.language in examples)setLanguage(p.language);if(p.state){try{setState(parseState(p.state))}catch{}}if(Array.isArray(p.logs))setLogs(p.logs.slice(-100));setStatus(p.status||'ready')}
 async function createRoom(){try{stop('ready');const data=await api({action:'create',client:client.current,payload:{files:latest.current.files,language:latest.current.language,state:initialState,logs:[],status:'ready'}});setRoom(data.id);setOwner(true);revision.current=0;setState(initialState);setLogs([]);setConnection('클라우드 연결됨');history.replaceState(null,'','?room='+data.id);setModal('');notify('방이 만들어졌습니다. 링크를 공유하세요.')}catch(e){notify(String(e))}}
 async function join(input:string){const id=input.trim().includes('?')?new URL(input.trim()).searchParams.get('room'):input.trim();if(!id)return;try{const data=await fetch('./api/rooms?id='+encodeURIComponent(id)).then(check);stop();setOwner(false);setAuto(false);setRoom(id);revision.current=data.revision;applyPayload(data.payload);setConnection('실시간 관전 중');history.replaceState(null,'','?room='+id);setModal('')}catch(e){notify(String(e))}}
 async function claim(){try{await api({action:'claim',id:room,client:client.current});setOwner(true);setStatus('ready');notify('편집 권한을 받았습니다. 실행을 눌러 시작하세요.')}catch(e){notify('진행자가 연결되어 있습니다. 연결 종료 후 15초 뒤 다시 시도하세요.')}}
 async function share(){if(!room){setModal('room');return}try{await navigator.clipboard.writeText(location.href);setCopied(true);setTimeout(()=>setCopied(false),2000)}catch{setJoinCode(location.href);setModal('share')}}
 function toggleExplorer(){if(window.innerWidth<=900)setMobileExplorer(v=>!v);else setExplorerOpen(v=>!v)}
 function changeLanguage(lang:Language){setMobileExplorer(false);stop('ready');setLanguage(lang);setState(initialState)}
 function download(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([files[language]],{type:'text/plain'}));a.download=fileNames[language];a.click();URL.revokeObjectURL(a.href)}
 function key(e:React.KeyboardEvent,down:boolean){if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(down)keys.current.add(e.key);else keys.current.delete(e.key)}}
 const statusText:any={ready:'실행 준비',loading:'런타임 준비 중',running:'실행 중',paused:'일시 정지',error:'실행 오류'};
 return <div className={'studio '+(!explorerOpen?'explorer-collapsed':'')+(mobileExplorer?' mobile-explorer-open':'')}>
 <header className="titlebar">
   <a className="brand" href="./"><Layers size={19}/><strong>multi cheat</strong><span>Web Collaborative Coding IDE</span></a>
   <div className="title-actions"><button className="room-code" onClick={()=>setModal('room')}>{room?'#ROOM-'+room.slice(0,8).toUpperCase():'LOCAL WORKSPACE'}</button><i/><a href="https://github.com/chsh3462-byte/multi-cheat" target="_blank" rel="noreferrer"><GitBranch size={14}/>GitHub</a><i/><button aria-label="사용 가이드" title="사용 가이드" onClick={()=>setModal('guide')}><BookOpen size={15}/></button><button className="avatar" aria-label="방 관리" onClick={()=>setModal('room')}>MC</button></div>
 </header>
 <div className="commandbar">
  <div className="menubar"><button aria-label="파일 탐색기 표시" title="파일 탐색기 표시" onClick={toggleExplorer}><PanelLeft size={16}/></button><button onClick={()=>setModal('room')}>File</button><button onClick={toggleExplorer}>View</button><button onClick={()=>setModal('guide')}>Help</button></div>
  <div className="execution-controls"><label htmlFor="language">Language:</label><div className="select-wrap"><select id="language" aria-label="언어 선택" disabled={!owner} value={language} onChange={e=>changeLanguage(e.target.value as Language)}><option value="javascript">JavaScript</option><option value="python">Python</option><option value="java">Java</option></select><ChevronDown size={12}/></div><button className="run" aria-label="실행" disabled={!owner||status==='loading'} onClick={run}><Play size={13} fill="currentColor"/>Run</button><button className="stop" aria-label="실행 중지" disabled={!owner} title="실행 중지" onClick={()=>stop()}><Square size={13}/></button><label className={'auto '+(auto?'enabled':'')}><input type="checkbox" checked={auto} disabled={!owner} onChange={e=>setAuto(e.target.checked)}/><Radio size={14}/>Real-time Play</label></div>
  <div className="command-right"><button aria-label="방 생성 / 입장" onClick={()=>setModal('room')}><Plus size={14}/><span>방 생성 / 입장</span></button><button aria-label="방 공유" onClick={share}>{copied?<Check size={14}/>:<Share2 size={14}/>}<span>{copied?'복사됨':'공유'}</span></button></div>
 </div>
 <main className="workbench">
  <nav className="activity-bar" aria-label="작업 도구"><button className={explorerOpen?'active':''} aria-label="파일 탐색기" title="파일 탐색기" onClick={toggleExplorer}><Files size={21}/></button><button className={searchOpen?'active':''} aria-label="파일 검색" title="파일 검색" onClick={()=>{setExplorerOpen(true);if(window.innerWidth<=900)setMobileExplorer(true);setSearchOpen(!searchOpen)}}><Search size={21}/></button><a href="https://github.com/chsh3462-byte/multi-cheat" target="_blank" rel="noreferrer" title="GitHub 소스"><GitBranch size={21}/></a><button aria-label="게임 실행" title="게임 실행" onClick={run} disabled={!owner||status==='loading'}><Play size={21}/></button><button aria-label="JSON 상태 보기" title="JSON 상태 보기" onClick={()=>setModal('state')}><Braces size={21}/></button><div className="activity-bottom"><button title="방 관리" aria-label="방 관리" onClick={()=>setModal('room')}><CircleUserRound size={20}/></button><button title="사용 가이드" aria-label="사용 가이드" onClick={()=>setModal('guide')}><Settings2 size={20}/></button></div></nav>
  <aside className="explorer">
   <div className="section-heading">EXPLORER<button title="방 생성 / 입장" aria-label="방 생성 / 입장" onClick={()=>setModal('room')}><Plus size={14}/></button></div>
   {searchOpen&&<div className="file-search"><Search size={13}/><input autoFocus aria-label="파일 이름 검색" placeholder="파일 이름 검색…" value={search} onChange={e=>setSearch(e.target.value)}/></div>}
   <div className="tree-root"><ChevronDown size={13}/>{room?'ROOM-'+room.slice(0,8).toUpperCase():'MULTI-CHEAT'}<span>{room?'SHARED':'LOCAL'}</span></div>
   <div className="tree-folder"><ChevronDown size={13}/><FolderOpen size={14}/><span>src</span></div>
   <div className="file-list">{(Object.keys(examples) as Language[]).filter(l=>fileNames[l].toLowerCase().includes(search.toLowerCase())).map(l=><button key={l} className={language===l?'active':''} disabled={!owner} onClick={()=>changeLanguage(l)}><span className={'language-icon '+l}>{l==='python'?'Py':l==='java'?'J':'JS'}</span>{fileNames[l]}{language===l&&<span className="file-mark">●</span>}</button>)}</div>
   <button className="tree-document" onClick={()=>setModal('state')}><Braces size={14}/>game-state.json</button>
   <button className="tree-document" onClick={()=>setModal('guide')}><BookOpen size={14}/>README.md</button>
   <div className="explorer-spacer"/>
   {room&&!owner&&<button className="claim" onClick={claim}><Lock size={13}/>편집 권한 받기</button>}
   <div className="room-presence"><span className={'presence-icon '+(room?'online':'')}/><div><b>{room?(owner?'진행자로 연결됨':'관전자로 연결됨'):'개인 작업 공간'}</b><span>{connection}</span></div></div>
   <details className="outline" open><summary>OUTLINE</summary><div><span className="symbol">ƒ</span>reset()</div><div><span className="symbol">ƒ</span>step(dx, dy, dt)</div><div><span className="symbol">ƒ</span>snapshot()</div></details>
  </aside>
  <section className="editor-panel" aria-label="소스 코드">
   <div className="file-tabs"><button className="file-active"><span className={'language-icon '+language}>{language==='python'?'Py':language==='java'?'J':'JS'}</span>{fileNames[language]}<span className="modified-dot"/></button><div className="editor-actions"><button aria-label="현재 코드 다운로드" title="현재 코드 다운로드" onClick={download}><Download size={14}/></button><button aria-label="실행" title="실행 · Ctrl+Enter" disabled={!owner||status==='loading'} onClick={run}><Play size={14}/></button><button aria-label="실행 중지" title="실행 중지" disabled={!owner} onClick={()=>stop()}><Square size={13}/></button></div></div>
   <div className="breadcrumbs"><span>src</span><ChevronRight size={12}/><span className={'language-icon '+language}>{language==='python'?'Py':language==='java'?'J':'JS'}</span><span>{fileNames[language]}</span><ChevronRight size={12}/><span className="symbol">ƒ</span><span>step</span></div>
   <div className="code-area"><pre ref={numbers} className="line-numbers" aria-hidden="true">{files[language].split('\n').map((_,i)=>i+1).join('\n')}</pre><div className="code-surface"><pre ref={highlightRef} className="syntax-layer" aria-hidden="true"><code>{highlightedCode}{'\n'}</code></pre><textarea ref={editor} aria-label="코드 에디터" maxLength={40000} spellCheck={false} readOnly={!owner} value={files[language]} onScroll={e=>{if(numbers.current)numbers.current.scrollTop=e.currentTarget.scrollTop;if(highlightRef.current){highlightRef.current.scrollTop=e.currentTarget.scrollTop;highlightRef.current.scrollLeft=e.currentTarget.scrollLeft}}} onChange={e=>setFiles({...files,[language]:e.target.value})} onKeyDown={e=>{if(e.key==='Tab'&&owner){e.preventDefault();const el=e.currentTarget,a=el.selectionStart,b=el.selectionEnd;setFiles({...files,[language]:files[language].slice(0,a)+'    '+files[language].slice(b)});requestAnimationFrame(()=>{el.selectionStart=el.selectionEnd=a+4})}if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}}}/></div><div className="minimap" aria-hidden="true"><pre>{highlightedCode}</pre><span/></div></div>
   <div className="editor-foot"><span>{owner?'Editing':'Read only'}<i/>UTF-8</span><span>Ctrl + Enter to run</span></div>
   <section className="console"><div className="bottom-tabs"><button className={tab==='console'?'selected':''} onClick={()=>setTab('console')}>TERMINAL</button><button className={tab==='logs'?'selected':''} onClick={()=>setTab('logs')}>LOGS <span>{logs.length}</span></button><div className="tab-tools"><button aria-label="콘솔 지우기" title="콘솔 지우기" onClick={()=>setLogs([])} disabled={!owner}><Trash2 size={13}/></button><button title="실행 가이드" aria-label="실행 가이드" onClick={()=>setModal('guide')}><MoreHorizontal size={16}/></button></div></div><div className="log-list" role="log"><div className="terminal-intro"><span className="terminal-prompt">multi-cheat</span><span> ~/src</span><br/><span className="terminal-command">$ run {fileNames[language]}</span><small>{language==='python'?'Python · Pyodide WebAssembly':language==='java'?'Java 21 · CheerpJ JVM':'JavaScript · Web Worker'}</small></div>{logs.length?logs.filter(l=>tab==='console'||l.kind!=='info').map((l,i)=><div className={'log '+l.kind} key={i}><time>{l.time}</time><span>{l.message}</span></div>):<div className="empty-log">Ready. Run을 눌러 게임을 시작하세요.</div>}<div className="terminal-cursor">▌</div></div></section>
  </section>
  <section className="preview-panel" aria-label="실시간 게임과 상태">
   <div className="live-game">
    <div className="game-heading"><span><Gamepad2 size={15}/>REAL-TIME GAME VIEW</span><div><span className={'runtime-state '+status}><span className="status-dot"/>{statusText[status]}</span><button aria-label="게임 재시작" title="게임 재시작" onClick={run} disabled={!owner||status==='loading'}><RotateCcw size={13}/></button><button aria-label="게임 전체 화면" title="게임 전체 화면" onClick={()=>canvas.current?.requestFullscreen().catch(()=>notify('전체 화면을 사용할 수 없습니다.'))}><Maximize2 size={13}/></button></div></div>
    <div className="game-hud"><span>SECTOR 01 <i/> <b>NEON CIRCUIT</b></span><span>SCORE: <strong>{String(state.score).padStart(3,'0')}</strong><i/> TICK: <strong>{status==='running'?(owner?fps:'REMOTE'):0}</strong></span></div>
    <div className="scene-viewport"><canvas ref={canvas} tabIndex={0} aria-label="Neon Circuit 게임. 클릭 후 WASD 또는 방향키로 이동" onKeyDown={e=>key(e,true)} onKeyUp={e=>key(e,false)} onBlur={()=>keys.current.clear()}/>
     <div className="player-hud"><div className="portrait"><Shield size={24}/></div><div><div className="player-name">EXPLORER <span>LV. 01</span></div><div className="health-bar"><span style={{width:Math.max(0,Math.min(100,state.hp/3*100))+'%'}}/></div><div className="energy-bar"><span/></div></div><span className="hp-value">{Math.max(0,state.hp)} HP</span></div>
     <div className="objective"><span>OBJECTIVE</span><strong>{Math.max(0,5-state.coins.length)}<small> / 5</small></strong><span>에너지 코어 수집</span></div>
     <div className="scene-caption"><span className="status-dot"/> ISOMETRIC VIEW <span>576 × 384 WORLD</span></div>
     <div className="touch-controls">{[['w',ArrowUp],['a',ArrowLeft],['s',ArrowDown],['d',ArrowRight]].map(([k,Icon]:any)=><button key={k} className={'key-'+k+(keys.current.has(k)?' pressed':'')} aria-label={k+' 이동'} disabled={!owner} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.current.add(k)}} onPointerUp={()=>keys.current.delete(k)} onPointerCancel={()=>keys.current.delete(k)}><span>{k.toUpperCase()}</span><Icon size={12}/></button>)}</div>
     {status==='ready'&&<button className="scene-start" onClick={run} disabled={!owner}><Play size={15} fill="currentColor"/>{owner?'Run to enter the sector':'진행자의 실행을 기다리는 중'}</button>}
     {status==='loading'&&<div className="loading-overlay"><span className="spinner"/><b>{names[language]} 런타임 준비 중</b><span>첫 실행에는 런타임을 다운로드합니다.</span><button onClick={()=>stop()}>취소</button></div>}
    </div>
    <div className="input-strip"><span>USER INPUT: <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>화면 클릭 후 이동 · 벽을 피해 코어를 수집하세요</span></div>
   </div>
   <div className="telemetry">
    <section className="json-panel"><div className="bottom-tabs"><span className="selected">JSON STATE <Braces size={12}/></span><button aria-label="JSON 상태 확대" title="JSON 상태 확대" onClick={()=>setModal('state')}><Maximize2 size={12}/></button></div><pre className="state-json">{highlight(JSON.stringify({player:{x:Math.round(state.player.x),y:Math.round(state.player.y),speed:state.speed,hp:state.hp},score:state.score,entities:state.coins.length,obstacles:state.walls.length},null,2))}</pre></section>
    <section className="loop-panel"><div className="bottom-tabs"><span className="selected">GAME LOOP <Activity size={12}/></span></div><div className="loop-data"><div><span>runtime</span><b className={status==='running'?'good':''}>{status==='running'?'running':status}</b></div><div><span>language</span><b>{names[language]}</b></div><div><span>tick rate</span><b>{owner?fps:'remote'}<em>{owner?' / s':''}</em></b></div><div><span>renderer</span><b>Canvas 2D</b></div><div><span>room sync</span><b>{room?'1,000 ms':'local'}</b></div><div><span>control</span><b>{owner?'editor':'spectator'}</b></div><div className="loop-trace"><span className={status==='running'?'good':''}>●</span> input → step → state → render</div></div></section>
   </div>
  </section>
 </main>
 <footer className="statusbar"><span className="remote-icon"><Code2 size={13}/></span><span><GitBranch size={12}/>main</span><span className="status-connection"><span className={'status-dot '+(room?'':'muted')}/>{connection}</span><span className="status-spacer"/><span>{names[language]}</span><span>UTF-8</span><span>Canvas 2D</span><button onClick={()=>setModal('guide')}>Built with Pyodide & CheerpJ</button></footer>
 {toast&&<div className="toast" role="status">{toast}</div>}
 {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal('')}}><section className={'modal '+(modal==='state'?'state-modal':'')}><button className="modal-close icon-button" aria-label="닫기" onClick={()=>setModal('')}><X size={20}/></button>{modal==='state'?<><div className="eyebrow">LIVE INSPECTOR</div><h2>Game state</h2><pre>{highlight(JSON.stringify(state,null,2))}</pre></>:modal==='guide'?<><div className="eyebrow">QUICK START</div><h2>코드와 플레이를 한 화면에서.</h2><ol><li>파일이나 언어를 선택하고 <b>Run</b>을 누르세요.</li><li>캔버스를 클릭하고 WASD 또는 방향키로 이동하세요.</li><li>SPEED, POINTS, 충돌 코드를 바꿔 규칙을 실험하세요.</li><li>Real-time Play를 켜면 코드 수정 1.2초 뒤 자동 실행됩니다.</li><li>방을 만들어 링크를 공유하세요. 참가자는 약 1초 간격으로 코드와 게임 상태를 받습니다.</li></ol><p>게임 좌표는 576×384이고, 화면에는 아이소메트릭으로 투영됩니다. 코인은 에너지 코어로 표시됩니다. 게임 규칙은 각 언어의 코드에서 계산합니다.</p><p>진행자가 브라우저를 닫은 뒤 15초가 지나면 다른 참가자가 편집 권한을 받을 수 있습니다. 공유 코드는 자동 실행하지 않습니다.</p><p>Python·Java 첫 실행에는 다운로드 시간이 필요합니다. Java 클래스 이름 Game, reset()과 step(dx,dy,dt)는 유지하세요.</p><p>방 링크는 접근 키입니다. 비밀 코드는 공유 방에 넣지 마세요.</p></>:<><div className="eyebrow">WORKSPACE</div><h2>{modal==='share'?'방 링크 복사':'함께 코딩할 방을 만드세요.'}</h2><p>방마다 코드, 게임 상태, 실행 로그가 독립적으로 저장됩니다.</p><button className="run wide" onClick={createRoom}><Plus size={16}/>현재 코드로 새 방 만들기</button><div className="divider">또는 기존 방에 입장</div><label className="field-label" htmlFor="room-input">방 코드 또는 공유 링크</label><input id="room-input" className="room-input" value={joinCode} onChange={e=>setJoinCode(e.target.value)} placeholder="공유받은 링크를 붙여넣으세요" onKeyDown={e=>e.key==='Enter'&&join(joinCode)}/><button className="wide" onClick={()=>join(joinCode)}>방 입장</button><small>링크를 아는 사람은 누구나 입장할 수 있습니다.</small></>}</section></div>}
 </div>
}
