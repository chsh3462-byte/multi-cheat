'use client';
import {useEffect,useRef,useState} from 'react';
import {Play,Square,RotateCcw,Share2,Plus,Code2,Terminal,ChevronDown,ArrowUp,ArrowDown,ArrowLeft,ArrowRight,Copy,Check,FolderCode,Radio,Settings2,Download,BookOpen,Gamepad2,Maximize2,Wifi,Lock,FileCode2,X} from 'lucide-react';
import {examples,type Language} from '../lib/examples';
import {initialState,parseState,type GameState} from '../lib/protocol';
type Log={time:string;message:string;kind:string};
const fileNames={javascript:'game.js',python:'game.py',java:'Game.java'};
const names={javascript:'JavaScript',python:'Python',java:'Java'};
const cleanCode=(v:any):v is typeof examples=>v&&Object.keys(examples).every(k=>typeof v[k]==='string'&&v[k].length<40000);
export default function Home(){
 const [language,setLanguage]=useState<Language>('javascript'),[files,setFiles]=useState({...examples}),[state,setState]=useState<GameState>(initialState),[logs,setLogs]=useState<Log[]>([]),[status,setStatus]=useState('ready'),[auto,setAuto]=useState(false),[room,setRoom]=useState(''),[owner,setOwner]=useState(true),[connection,setConnection]=useState('로컬 연습'),[modal,setModal]=useState(''),[joinCode,setJoinCode]=useState(''),[toast,setToast]=useState(''),[tab,setTab]=useState('console'),[copied,setCopied]=useState(false),[fps,setFps]=useState(0);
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
 useEffect(()=>{
 const c=canvas.current;if(!c)return;const ctx=c.getContext('2d')!;const scale=2;c.width=576*scale;c.height=384*scale;ctx.scale(scale,scale);
 ctx.fillStyle='#101a26';ctx.fillRect(0,0,576,384);
 ctx.strokeStyle='#1b2937';ctx.lineWidth=1;for(let x=0;x<576;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,384);ctx.stroke()}for(let y=0;y<384;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(576,y);ctx.stroke()}
 ctx.fillStyle='#1c3238';ctx.fillRect(28,28,40,40);ctx.strokeStyle='#3a7664';ctx.strokeRect(28,28,40,40);
 for(const [x,y,w,h] of state.walls){ctx.fillStyle='#283849';ctx.fillRect(x,y,w,h);ctx.fillStyle='#3d5268';ctx.fillRect(x,y,w,3);ctx.fillStyle='#182532';ctx.fillRect(x+w-4,y,4,h);for(let a=y+12;a<y+h;a+=24){ctx.fillStyle='#344759';ctx.fillRect(x+8,a,Math.max(0,w-16),2)}}
 for(const [x,y] of state.coins){ctx.shadowColor='#ffd86d';ctx.shadowBlur=15;ctx.fillStyle='#ffd86d';ctx.beginPath();ctx.moveTo(x,y-9);ctx.lineTo(x+7,y);ctx.lineTo(x,y+9);ctx.lineTo(x-7,y);ctx.closePath();ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#fff0b3';ctx.fillRect(x-1,y-5,2,7)}
 const {x,y}=state.player;ctx.shadowColor='#76efb6';ctx.shadowBlur=20;ctx.fillStyle='#76efb6';ctx.fillRect(x-10,y-10,20,20);ctx.shadowBlur=0;ctx.fillStyle='#183b32';ctx.fillRect(x-5,y-4,3,4);ctx.fillRect(x+3,y-4,3,4);ctx.fillRect(x-4,y+4,9,2);
 if(state.hp<=0||state.coins.length===0){ctx.fillStyle='#0b111ed9';ctx.fillRect(0,0,576,384);ctx.textAlign='center';ctx.fillStyle=state.hp<=0?'#ff8e98':'#76efb6';ctx.font='bold 26px sans-serif';ctx.fillText(state.hp<=0?'GAME OVER':'CIRCUIT COMPLETE',288,185);ctx.font='16px sans-serif';ctx.fillStyle='#b6c3d3';ctx.fillText('재시작 버튼으로 다시 도전하세요',288,220)}
 },[state]);
 async function check(r:Response){const data:any=await r.json();if(!r.ok){const e:any=new Error(data.error||'편집 권한을 가져올 수 없습니다.');e.status=r.status;throw e}return data}
 async function api(body:any){return check(await fetch('./api/rooms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}))}
 function applyPayload(p:any){if(cleanCode(p.files))setFiles(p.files);if(p.language in examples)setLanguage(p.language);if(p.state){try{setState(parseState(p.state))}catch{}}if(Array.isArray(p.logs))setLogs(p.logs.slice(-100));setStatus(p.status||'ready')}
 async function createRoom(){try{stop('ready');const data=await api({action:'create',client:client.current,payload:{files:latest.current.files,language:latest.current.language,state:initialState,logs:[],status:'ready'}});setRoom(data.id);setOwner(true);revision.current=0;setState(initialState);setLogs([]);setConnection('클라우드 연결됨');history.replaceState(null,'','?room='+data.id);setModal('');notify('방이 만들어졌습니다. 링크를 공유하세요.')}catch(e){notify(String(e))}}
 async function join(input:string){const id=input.trim().includes('?')?new URL(input.trim()).searchParams.get('room'):input.trim();if(!id)return;try{const data=await fetch('./api/rooms?id='+encodeURIComponent(id)).then(check);stop();setOwner(false);setAuto(false);setRoom(id);revision.current=data.revision;applyPayload(data.payload);setConnection('실시간 관전 중');history.replaceState(null,'','?room='+id);setModal('')}catch(e){notify(String(e))}}
 async function claim(){try{await api({action:'claim',id:room,client:client.current});setOwner(true);setStatus('ready');notify('편집 권한을 받았습니다. 실행을 눌러 시작하세요.')}catch(e){notify('진행자가 연결되어 있습니다. 연결 종료 후 15초 뒤 다시 시도하세요.')}}
 async function share(){if(!room){setModal('room');return}try{await navigator.clipboard.writeText(location.href);setCopied(true);setTimeout(()=>setCopied(false),2000)}catch{setJoinCode(location.href);setModal('share')}}
 function changeLanguage(lang:Language){stop('ready');setLanguage(lang);setState(initialState)}
 function download(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([files[language]],{type:'text/plain'}));a.download=fileNames[language];a.click();URL.revokeObjectURL(a.href)}
 function key(e:React.KeyboardEvent,down:boolean){if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();if(down)keys.current.add(e.key);else keys.current.delete(e.key)}}
 const statusText:any={ready:'실행 준비',loading:'런타임 준비 중',running:'실행 중',paused:'일시 정지',error:'실행 오류'};
 return <div className="studio">
 <header className="topbar"><a className="brand" href="./"><span className="brand-icon"><Code2 size={23}/></span>multi cheat<span className="beta">STUDIO</span></a><div className="topnav"><span className="nav-active">플레이그라운드</span><button onClick={()=>setModal('guide')}><BookOpen size={15}/>가이드</button></div><button className="avatar" onClick={()=>setModal('room')} title="방 관리">MC</button></header>
 <div className="workspace-bar"><div><div className="eyebrow">YOUR CODE. YOUR RULES.</div><h1>작은 코드, 새로운 플레이.</h1><p>코드를 바꾸면 게임도 바뀝니다. 함께 만들고 바로 플레이하세요.</p></div><div className="room-actions"><button onClick={()=>setModal('room')}><Plus size={16}/>방 생성 / 입장</button><button className="light" onClick={share}>{copied?<Check size={16}/>:<Share2 size={16}/>} {copied?'링크 복사됨':'방 공유'}</button></div></div>
 <div className="room-strip"><span className="room-tag"><FolderCode size={16}/>{room?'ROOM '+room.slice(0,8).toUpperCase():'개인 플레이그라운드'}</span><span className="connection"><span className={room?'dot':'dot dim'}/>{connection}</span><span className="room-hint">{room?(owner?'내가 편집 · 링크를 가진 누구나 관전':'관전 모드 · 진행자 코드와 게임 동기화'):'방을 만들면 다른 기기에서도 함께 볼 수 있어요'}</span>{room&&!owner&&<button className="small" onClick={claim}><Lock size={13}/>편집 권한 받기</button>}</div>
 <main className="panels">
 <section className="editor-panel"><div className="panel-heading"><span><Code2 size={17}/>코드 에디터</span><span className="muted">SOURCE</span></div><div className="editor-toolbar"><div className="language-select"><select aria-label="언어 선택" value={language} disabled={!owner} onChange={e=>changeLanguage(e.target.value as Language)}><option value="javascript">JavaScript</option><option value="python">Python</option><option value="java">Java</option></select><ChevronDown size={14}/></div><label className="auto"><input type="checkbox" checked={auto} disabled={!owner} onChange={e=>setAuto(e.target.checked)}/><span/>자동 반영</label><button className="run" disabled={!owner||status==='loading'} onClick={run}><Play size={14} fill="currentColor"/>실행</button><button className="icon-button" disabled={!owner} onClick={()=>stop()} aria-label="실행 중지"><Square size={14}/></button></div>
 <div className="file-tabs"><button className="file-active"><FileCode2 size={14}/>{fileNames[language]}<span className="file-dot"/></button><button className="icon-button download" title="현재 코드 다운로드" aria-label="현재 코드 다운로드" onClick={download}><Download size={15}/></button></div>
 <div className="code-area"><pre ref={numbers} className="line-numbers" aria-hidden="true">{files[language].split('\n').map((_,i)=>i+1).join('\n')}</pre><textarea ref={editor} aria-label="코드 에디터" maxLength={40000} spellCheck={false} readOnly={!owner} value={files[language]} onScroll={e=>{if(numbers.current)numbers.current.scrollTop=e.currentTarget.scrollTop}} onChange={e=>setFiles({...files,[language]:e.target.value})} onKeyDown={e=>{if(e.key==='Tab'){e.preventDefault();const el=e.currentTarget,a=el.selectionStart,b=el.selectionEnd;setFiles({...files,[language]:files[language].slice(0,a)+'    '+files[language].slice(b)});requestAnimationFrame(()=>{el.selectionStart=el.selectionEnd=a+4})}if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();run()}}}/></div>
 <div className="editor-foot"><span>{names[language]}<span className="muted"> · UTF-8</span></span><span>Ctrl + Enter로 실행</span></div>
 <div className="console"><div className="console-tabs"><button className={tab==='console'?'selected':''} onClick={()=>setTab('console')}><Terminal size={14}/>콘솔 <span>{logs.length}</span></button><button className={tab==='protocol'?'selected':''} onClick={()=>setTab('protocol')}>이벤트 JSON</button><button className="clear" onClick={()=>setLogs([])} disabled={!owner}>지우기</button></div><div className="log-list" role="log">{tab==='protocol'?<pre>{JSON.stringify(state,null,2)}</pre>:logs.length?logs.map((l,i)=><div className={'log '+l.kind} key={i}><time>{l.time}</time><span>{l.message}</span></div>):<div className="empty-log"><span>›</span> 실행을 누르면 출력과 런타임 상태가 표시됩니다.</div>}</div></div>
 </section>
 <section className="preview-panel"><div className="panel-heading"><span><Gamepad2 size={18}/>게임 프리뷰 <span className="live-badge">LIVE</span></span><button className="icon-button" aria-label="게임 전체 화면" onClick={()=>canvas.current?.requestFullscreen().catch(()=>notify('전체 화면을 사용할 수 없습니다.'))}><Maximize2 size={16}/></button></div><div className="game-title"><div><h2>Coin Circuit <span>2D</span></h2><p>코인을 모으고, 벽을 피하세요.</p></div><span className={'run-status '+status}><span className="dot"/>{statusText[status]}</span></div>
 <div className="game-stats"><div><span>SCORE</span><strong>{String(state.score).padStart(3,'0')}</strong></div><div><span>HEALTH</span><strong className="hearts">{'♥'.repeat(Math.max(0,Math.min(10,state.hp)))}<em>{'♡'.repeat(Math.max(0,3-state.hp))}</em></strong></div><div><span>COINS</span><strong>{5-state.coins.length}<small> / 5</small></strong></div></div>
 <div className="canvas-wrap"><canvas ref={canvas} tabIndex={0} aria-label="Coin Circuit 게임. 클릭 후 WASD 또는 방향키로 이동" onKeyDown={e=>key(e,true)} onKeyUp={e=>key(e,false)} onBlur={()=>keys.current.clear()}/>{status==='ready'&&<div className="start-overlay"><div className="start-icon"><Play size={22}/></div><b>코드에서 시작되는 플레이</b><span>실행을 누르고 첫 코인을 모아보세요.</span><button className="run" disabled={!owner} onClick={run}><Play size={14}/>게임 실행</button></div>}{status==='loading'&&<div className="loading-overlay"><span className="spinner"/><b>{names[language]} 준비 중</b><span>첫 실행에는 런타임을 다운로드합니다.</span><button onClick={()=>stop()}>취소</button></div>}</div>
 <div className="game-controls"><div className="key-hint"><kbd>W</kbd><div><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></div></div><span>게임 화면을 클릭한 뒤 이동<br/><small>방향키도 사용할 수 있어요</small></span><button onClick={run} disabled={!owner||status==='loading'}><RotateCcw size={15}/>재시작</button></div>
 <div className="touch-controls">{[['w',ArrowUp],['a',ArrowLeft],['s',ArrowDown],['d',ArrowRight]].map(([k,Icon]:any)=><button key={k} aria-label={k+' 이동'} disabled={!owner} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);keys.current.add(k)}} onPointerUp={()=>keys.current.delete(k)} onPointerCancel={()=>keys.current.delete(k)}><Icon size={19}/></button>)}</div>
 <div className="inspector"><div className="inspector-title"><span><Settings2 size={15}/>모델 인스펙터</span><span>STATE</span></div><div className="inspector-grid"><div><span>player.position</span><code>{state.player.x.toFixed(0)}, {state.player.y.toFixed(0)}</code></div><div><span>player.speed</span><code>{state.speed} <em>px/s</em></code></div><div><span>game.loop</span><code className={status==='running'?'green':''}>{status==='running'?fps+' ticks/s':'idle'}</code></div><div><span>render.engine</span><code>Canvas 2D</code></div></div></div>
 <div className="tip"><span>✦</span><p><b>나만의 규칙을 만들어 보세요.</b><br/>코드의 <code>SPEED = 180</code>을 바꾸고 실행하면 이동 속도가 달라집니다.</p></div>
 </section></main>
 <footer><span><span className="dot"/>브라우저에서 실행 · 기기에 설치할 필요 없이</span><span>JavaScript · Python / Pyodide · Built with CheerpJ</span></footer>
 {toast&&<div className="toast" role="status">{toast}</div>}
 {modal&&<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal('')}}><section className="modal"><button className="modal-close icon-button" aria-label="닫기" onClick={()=>setModal('')}><X size={20}/></button>{modal==='guide'?<><div className="eyebrow">QUICK START</div><h2>코드와 플레이를 한 화면에서.</h2><ol><li>언어를 선택하고 <b>실행</b>을 누르세요.</li><li>캔버스를 클릭하고 WASD 또는 방향키로 이동하세요.</li><li>SPEED, POINTS, 충돌 코드를 바꿔 규칙을 실험하세요.</li><li>방을 만들어 링크를 공유하세요. 참가자는 약 1초 간격으로 코드와 게임 상태를 받습니다.</li></ol><p>진행자가 브라우저를 닫은 뒤 15초가 지나면 다른 참가자가 편집 권한을 받을 수 있습니다. 공유 코드는 자동 실행하지 않습니다.</p><p>Python과 Java는 첫 실행에 다운로드 시간이 필요합니다. Java 클래스 이름은 Game, reset()과 step(dx,dy,dt)는 유지하세요.</p><p>방 링크는 접근 키입니다. 비밀 코드는 공유 방에 넣지 마세요.</p></>:<><div className="eyebrow">BETTER TOGETHER</div><h2>{modal==='share'?'방 링크 복사':'함께 코딩할 준비가 됐나요?'}</h2><p>방마다 코드, 게임 상태, 실행 로그가 독립적으로 저장됩니다.</p><button className="run wide" onClick={createRoom}><Plus size={16}/>현재 코드로 새 방 만들기</button><div className="divider">또는 기존 방에 입장</div><label className="field-label">방 코드 또는 공유 링크</label><input className="room-input" value={joinCode} onChange={e=>setJoinCode(e.target.value)} placeholder="공유받은 링크를 붙여넣으세요" onKeyDown={e=>e.key==='Enter'&&join(joinCode)}/><button className="wide" onClick={()=>join(joinCode)}>방 입장</button><small>링크를 아는 사람은 누구나 입장할 수 있습니다.</small></>}</section></div>}
 </div>
}