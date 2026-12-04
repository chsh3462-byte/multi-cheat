'use client';
import {flushSync} from 'react-dom';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Trash2,Undo2,Globe,MousePointer2,Play,Pause,Square,SkipBack,RotateCcw,Copy,Check,Plus,X,Folder,FileCode2,Files,Search,GitBranch,Settings2,Terminal,MessageSquare,Braces,Activity,ImagePlus,Monitor,Home,ChevronRight,ChevronDown,ArrowRight,CheckCircle2,Layers,Users,Link2,Maximize2,Save,Keyboard,Command,Box,SlidersHorizontal} from 'lucide-react';

import {localizeUI} from '../components/localize-ui';
import {locales,localeNames,type Locale} from '../lib/i18n';

import {codePattern, editFile, deleteFile, restoreFile, filenames, invalidCode, missingRoom, networkError, readFiles, sharedMode, type Language, type RoomSnapshot, type Workspace} from '../lib/room-document';
import {requestRoom, RoomSession} from '../lib/room-session';
import {newlineEdit} from '../lib/editor-newline';
import {complete} from '../lib/completions';
import {useStudio} from '../hooks/use-studio';
import {useRoomTools} from '../hooks/use-room-tools';
import {FrameView} from '../components/frame-view';
import {GitHubFile} from '../components/github-file';
import {trackRemoteSelection,type EditorSelection} from '../lib/editor-selection';
import {fileTypes,fileTemplate,initialFiles,validFilename,type FileType} from '../lib/file-templates';
const languages:Language[]=Object.keys(filenames) as Language[];
const languageMark:Record<Language,string>={Python:'Py',Java:'J',JavaScript:'JS','HTML/CSS':'Web',C:'C','C++':'C++'};
const storageKey='multi-cheat-ui-workspaces-v1';
function Logo({className=''}:{className?:string}){return <img className={'brand-image '+className} src="./brand-logo.png" alt="NULLBIT STUDIO"/>}
function Empty({icon:Icon=Box,title,detail,compact=false}:{icon?:typeof Box;title:string;detail?:string;compact?:boolean}){return <div className={'empty-state '+(compact?'compact':'')}><span className="empty-icon"><Icon size={compact?22:30} strokeWidth={1.3}/></span><strong>{title}</strong>{detail&&<p>{detail}</p>}</div>}

function LocalePicker({locale,setLocale}:{locale:Locale;setLocale:(value:Locale)=>void}){return <label className="locale-picker"><Globe size={15}/><select data-no-i18n aria-label="Language / 언어 / 语言 / 言語" value={locale} onChange={e=>setLocale(e.target.value as Locale)}>{locales.map(l=><option value={l} key={l}>{localeNames[l]}</option>)}</select></label>}

export default function HomePage(){
 const [locale,setLocale]=useState<Locale>('ko'),[motion,setMotion]=useState(true),[theme,setTheme]=useState<'aurora'|'nebula'|'amber'>('aurora');
 const [intro,setIntro]=useState(true),[screen,setScreen]=useState<'start'|'ide'>('start');
 const [language,setLanguage]=useState<Language>('Python'),[recent,setRecent]=useState<Workspace[]>([]);
 const [room,setRoom]=useState<Workspace|null>(null),[roomName,setRoomName]=useState(''),[mode,setMode]=useState('협업 워크스페이스'),[joinCode,setJoinCode]=useState('');
 const [modal,setModal]=useState(''),[notice,setNotice]=useState(''),[error,setError]=useState(''),[role,setRole]=useState('편집');
 const [files,setFiles]=useState<Record<string,string>>({'main.py':''}),[active,setActive]=useState('main.py'),[newFile,setNewFile]=useState('');
 const [deleted,setDeleted]=useState<{name:string;body:string}|null>(null),[deleteTarget,setDeleteTarget]=useState('');
 const [fileType,setFileType]=useState<FileType>('py'),[withTemplate,setWithTemplate]=useState(true);
 const [bottomTab,setBottomTab]=useState('TERMINAL'),[stateTab,setStateTab]=useState('INSPECTOR'),[auto,setAuto]=useState(false),[hitboxes,setHitboxes]=useState(false),[speed,setSpeed]=useState(1),[slot,setSlot]=useState('1');
 const [sidebar,setSidebar]=useState(true),[search,setSearch]=useState(''),[showSearch,setShowSearch]=useState(false),[dragging,setDragging]=useState(false),[draft,setDraft]=useState(''),[copied,setCopied]=useState(false);
 const session=useRef<RoomSession|null>(null), opening=useRef(false);
 const [connecting,setConnecting]=useState(false),[syncStatus,setSyncStatus]=useState('');
 const scope=screen==='ide'?(room?.id??''):'';
 useEffect(()=>{setDeleted(null)},[scope]);

 const studio=useStudio(scope,speed), tools=useRoomTools(scope,session,setNotice);
 useEffect(()=>{if(!(active in files)){if(active)studio.reset();const next=Object.keys(files)[0]??'';setActive(next);if(next)setLanguage(sourceLanguage(next))}},[files,active,studio.reset]);
 const chatPanel=useRef<HTMLDivElement>(null),followChat=useRef(true);
 const lastMessage=tools.chat.at(-1)?.id;
 useLayoutEffect(()=>{followChat.current=true},[scope,bottomTab]);
 useLayoutEffect(()=>{
   const panel=chatPanel.current;
   if(bottomTab==='CHAT'&&followChat.current&&panel)panel.scrollTop=panel.scrollHeight;
 },[bottomTab,scope,lastMessage]);
 const [caret,setCaret]=useState(-1);
 const content=files[active]??'';
 const suggestion=role==='편집'&&caret>=0?complete(active,content,caret,caret):null;
 const projectInput=auto?JSON.stringify(files):'';
 const runLatest=useRef(()=>{});runLatest.current=()=>studio.run(active,files);
 useEffect(()=>{if(!auto||!scope||!content.trim())return;const timer=setTimeout(()=>runLatest.current(),750);return ()=>clearTimeout(timer)},[auto,scope,content,active,projectInput]);
 const selection=useRef<EditorSelection|null>(null);
 useLayoutEffect(()=>{
   const range=selection.current, current=session.current;
   selection.current=null;
   if(!range || !current || range.file!==active || document.activeElement!==editor.current)return;
   const field=editor.current!;
   field.setSelectionRange(range.start,range.end,range.direction);
   field.scrollTop=range.scrollTop;field.scrollLeft=range.scrollLeft;
 },[files,active]);
 useEffect(()=>{
   const guard=(event:BeforeUnloadEvent)=>{if(session.current?.dirty){event.preventDefault();event.returnValue=''}};
   window.addEventListener('beforeunload',guard);
   return ()=>{window.removeEventListener('beforeunload',guard);session.current?.close()};
 },[]);
 const fileInput=useRef<HTMLInputElement>(null),editor=useRef<HTMLTextAreaElement>(null),dialog=useRef<HTMLDialogElement>(null),previousFocus=useRef<HTMLElement|null>(null);
 useEffect(()=>{try{const saved=localStorage.getItem('multi-cheat-locale');if(locales.includes(saved as Locale))setLocale(saved as Locale)}catch{}},[]);
 useEffect(()=>{document.documentElement.lang=locale;try{localStorage.setItem('multi-cheat-locale',locale)}catch{}},[locale]);
 useEffect(()=>{try{const data=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(data))setRecent(data.filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string'&&languages.includes(x.language)).slice(0,6));const code=new URL(location.href).searchParams.get('room');if(code)setJoinCode(code)}catch{}},[]);
 useEffect(()=>{if(!intro)return;const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;const timer=setTimeout(()=>setIntro(false),reduced?150:2600);return()=>clearTimeout(timer)},[intro]);
 useEffect(()=>{if(!notice)return;const timer=setTimeout(()=>setNotice(''),4000);return()=>clearTimeout(timer)},[notice]);
 useEffect(()=>{if(modal){previousFocus.current=document.activeElement as HTMLElement;dialog.current?.showModal()}else{dialog.current?.close();previousFocus.current?.focus()}},[modal]);
 function openModal(value:string,target=active){setError('');if(value==='delete')setDeleteTarget(target);if(value==='file'){const ext=active.split('.').pop() as FileType;setFileType(fileTypes.includes(ext)?ext:'py');setNewFile('');setWithTemplate(true)}setModal(value)}
 function remember(ws:Workspace){const next=[ws,...recent.filter(x=>x.id!==ws.id)].slice(0,6);setRecent(next);try{localStorage.setItem(storageKey,JSON.stringify(next))}catch{}}
 function safeToLeave(){
   if(!session.current?.dirty)return true;
   setNotice('저장이 끝난 뒤 이동하세요.');return false;
 }
 function goHome(){
   if(opening.current||!safeToLeave())return;
   session.current?.close();session.current=null;setScreen('start');setModal('');
 }
 function openWorkspace(ws:Workspace,snapshot?:RoomSnapshot){
   session.current?.close();session.current=null;
   if(snapshot){
     const current=new RoomSession(snapshot,remote=>{const refresh=()=>setFiles(readFiles(current.doc));if(remote)flushSync(refresh);else refresh()},setSyncStatus);
     session.current=current;setFiles(readFiles(current.doc));
     trackRemoteSelection(current.doc,()=>{
       const field=editor.current;
       if(!field||document.activeElement!==field)return null;
       const name=field.dataset.file!;
       return {file:name,start:field.selectionStart,end:field.selectionEnd,direction:field.selectionDirection,scrollTop:field.scrollTop,scrollLeft:field.scrollLeft};
     },range=>{selection.current=range});
   }else if(room?.id!==ws.id||room.language!==ws.language){setFiles(initialFiles(filenames[ws.language],locale))}
   setActive(filenames[ws.language]);setRoom(ws);setLanguage(ws.language);setRole('편집');setScreen('ide');
   setSidebar(window.innerWidth>900);setModal('');setError('');setAuto(false);setDraft('');remember(ws);
 }
 async function connect(path:string,body?:object){
   if(opening.current||!safeToLeave())return;
   opening.current=true;setConnecting(true);setError('');
   try{const result:RoomSnapshot=await requestRoom(path,body);openWorkspace(result.workspace,result);setRoomName('')}
   catch(err){setError(err instanceof Error&&err.message===missingRoom?missingRoom:networkError)}
   finally{opening.current=false;setConnecting(false)}
 }
 function createWorkspace(){
   if(mode===sharedMode){void connect('',{action:'create',name:roomName.trim(),language,locale});return}
   if(safeToLeave())openWorkspace({id:'LOCAL-'+crypto.randomUUID().slice(0,6),name:roomName.trim()||'Untitled workspace',mode,language});
 }
 function joinWorkspace(code=joinCode){
   const id=code.trim().toUpperCase();
   if(!codePattern.test(id)){setError(invalidCode);return}
   void connect('?room='+id);
 }
 function openEditor(){if(!opening.current&&safeToLeave())openWorkspace({id:'LOCAL',name:'Untitled workspace',mode:'개인 워크스페이스',language})}
 function writeFile(name:string,value:string,create=false){
   if(role!=='편집'||!name)return;
   if(session.current)editFile(session.current.doc,name,value,create);
   else setFiles(f=>({...f,[name]:value}));
 }
 function changeLanguage(value:Language){
   const name=filenames[value];
   if(!(name in files)){if(role!=='편집')return;for(const [file,body] of Object.entries(initialFiles(name,locale)))if(!(file in files))writeFile(file,body,true)}
   setLanguage(value);setActive(name);
 }
 async function copyCode(){if(!room||!session.current)return;try{await navigator.clipboard.writeText(room.id);setCopied(true);setTimeout(()=>setCopied(false),1800)}catch{setNotice('복사할 방 코드: '+room.id)}}
 function deleteButton(name:string){
   return role==='편집'&&<button className="remove-file" aria-label={name+' ×'} title={name+' ×'} onClick={()=>openModal('delete',name)}><X size={13}/></button>;
 }
 function removeCurrentFile(){
   if(role!=='편집'||!deleteTarget||!(deleteTarget in files))return;
   setDeleted({name:deleteTarget,body:files[deleteTarget]});
   if(session.current)deleteFile(session.current.doc,deleteTarget);
   else setFiles(prev=>Object.fromEntries(Object.entries(prev).filter(([name])=>name!==deleteTarget)));
   studio.reset();setModal('');setNotice('파일을 삭제했습니다. 삭제 취소로 복원할 수 있습니다.');
 }
 function undoDelete(){
   if(!deleted||role!=='편집')return;
   if(deleted.name in files){setNotice('같은 이름의 파일이 이미 있습니다. 기존 파일을 덮어쓰지 않습니다.');return}
   if(session.current)restoreFile(session.current.doc,deleted.name);
   else setFiles(prev=>({...prev,[deleted.name]:deleted.body}));
   setActive(deleted.name);setLanguage(sourceLanguage(deleted.name));setDeleted(null);
 }
 function execute(){setBottomTab('TERMINAL');studio.run(active,files)}
 const proposedFile=newFile.trim().includes('.')?newFile.trim():newFile.trim()+'.'+fileType;
 function addFile(){const name=proposedFile;if(!validFilename(name)||name in files){setError(name.endsWith('.java')?'Java 파일명은 유효한 클래스 이름이어야 하며 중복될 수 없습니다.':'지원하는 확장자와 중복되지 않는 파일명을 입력하세요.');return}if(role!=='편집')return;writeFile(name,withTemplate?fileTemplate(name,locale):'',true);const css=name.slice(0,name.lastIndexOf('/')+1)+'style.css';if(withTemplate&&name.endsWith('.html')&&!(css in files))writeFile(css,'',true);setActive(name);if(!/\.(txt|json)$/.test(name))setLanguage(sourceLanguage(name));setNewFile('');setModal('')}
 function sourceLanguage(name:string):Language{
   const ext=name.split('.').pop()??'';
   const types:Record<string,Language>={py:'Python',java:'Java',html:'HTML/CSS',css:'HTML/CSS',c:'C',h:'C',cpp:'C++',hpp:'C++'};
   return types[ext]??'JavaScript';
 }
 function pickedAssets(list:FileList|null){if(role==='편집'&&list)void tools.upload(Array.from(list));if(fileInput.current)fileInput.current.value='';setDragging(false)}
 return localizeUI(<main data-locale={locale} data-theme={theme} className={(screen==='start'?'app launch-app':'app ide-app')+(!motion?' motion-paused':'')}>
 {intro&&<div className="brand-intro" role="status" aria-label="NULLBIT STUDIO 로고 애니메이션"><div className="intro-halo"/><div className="logo-assembly">{[0,1,2,3].map(n=><img key={n} className={'logo-piece piece-'+n} src="./brand-logo.png" alt={n===0?'NULLBIT STUDIO':''}/>)}</div><div className="intro-wordmark">multi cheat<span>A WORKSPACE BY NULLBIT STUDIO</span></div><button className="intro-skip" onClick={()=>setIntro(false)}>건너뛰기</button></div>}
 {screen==='start'?<>
 <header className="launcher-header"><a className="brand" href="#" onClick={e=>{e.preventDefault();setIntro(true)}} aria-label="multi cheat 로고 애니메이션 다시 보기"><Logo/><b>multi cheat</b><span className="brand-divider"/> <span className="muted">NULLBIT STUDIO</span></a><div className="header-actions"><LocalePicker locale={locale} setLocale={setLocale}/><button className="motion-button" aria-label={motion?'모션 끄기':'모션 켜기'} aria-pressed={!motion} onClick={()=>setMotion(!motion)}>{motion?<Pause size={14}/>:<Play size={14}/>}<span>{motion?'모션 끄기':'모션 켜기'}</span></button><a href="https://github.com/chsh3462-byte/multi-cheat" target="_blank" rel="noreferrer"><GitBranch size={16}/>GitHub</a></div></header>
 <div className="launcher-body">
 <section className="launch-hero portal-hero" onPointerMove={e=>{if(!motion||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');e.currentTarget.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');e.currentTarget.style.setProperty('--tilt',(((e.clientX-r.left)/r.width-.5)*8)+'deg')}} onPointerLeave={e=>{e.currentTarget.style.setProperty('--tilt','0deg')}}>
 <div className="hero-copy"><div className="eyebrow"><span className="tiny-square"/> NULLBIT / CREATIVE SPACE</div><h1>아이디어의 문을 열고,<br/><span>당신의 세계를 설계하세요.</span></h1><p>한 점의 아이디어가 무한한 작업 공간으로.<br/>코드와 프리뷰를 위한 새로운 시작.</p><div className="hero-actions"><button className="primary" onClick={()=>openModal('create')}><Plus size={18}/>새 방 만들기</button><button className="secondary" onClick={openEditor}><CodeIcon/>에디터 열기</button></div><div className="hero-bottom"><div className="theme-switch" role="group" aria-label="분위기 선택">{(['aurora','nebula','amber'] as const).map((v,i)=><button key={v} aria-label={['오로라','네뷸라','앰버'][i]} title={['오로라','네뷸라','앰버'][i]} aria-pressed={theme===v} className={'theme-dot '+v+(theme===v?' selected':'')} onClick={()=>setTheme(v)}/>)}</div><span>빈 캔버스, 무한한 가능성</span></div></div>
 <div className="portal-scene"><div className="portal-stars" aria-hidden="true">{Array.from({length:16},(_,i)=><i key={i} style={{left:(i*67%97)+'%',top:(i*37%89)+'%',animationDelay:(i%5)+'s'}}/>)}</div><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="orbit orbit-three"/><div className="portal-axis axis-x"/><div className="portal-axis axis-y"/>
 <button className="portal-core" onClick={openEditor} aria-label="로고를 눌러 작업 공간 열기"><div className="core-glow"/><Logo/><span className="core-label">작업 공간으로 입장</span><span className="core-corners"/></button>
 <div className="orbit-card code-orbit"><div className="orbit-card-top"><FileCode2 size={15}/><span>코드 패널</span><span className="orbit-status"/></div><div className="orbit-filename"><span className={'language-mark '+language.toLowerCase()}>{languageMark[language]}</span>{filenames[language]}<span className="orbit-caret"/></div><div className="orbit-lines"><i/><i/><i/></div></div>
 <div className="orbit-card preview-orbit"><div className="orbit-card-top"><Monitor size={15}/><span>프리뷰 패널</span></div><div className="orbit-preview"><Box size={26} strokeWidth={1}/><span>코드 실행 대기 중</span></div></div>
 <div className="portal-coordinate coordinate-top">NULLBIT STUDIO / 001</div><div className="portal-coordinate coordinate-bottom"><span className="tiny-square"/>탐색 준비 완료</div><div className="portal-caption"><MousePointer2 size={14}/>로고 주변을 움직여 보세요</div></div></section>
 <section className="launch-settings"><div className="preset-panel"><div className="section-label"><CodeIcon/><h2>언어 프리셋</h2><span>언어별 기본 틀</span></div><div className="presets">{languages.map(l=><button key={l} aria-pressed={language===l} className={language===l?'selected':''} onClick={()=>setLanguage(l)}><span className={'language-mark '+l.toLowerCase()}>{languageMark[l]}</span><span>{l}<small>{filenames[l]}</small></span>{language===l&&<Check size={15}/>}</button>)}</div></div>
 <form className="join-panel" onSubmit={e=>{e.preventDefault();setError('');joinWorkspace()}}><div className="section-label"><Link2 size={17}/><h2>방 코드로 입장</h2></div><div className="join-input"><input aria-label="방 코드" placeholder="MC-…" value={joinCode} onChange={e=>{setJoinCode(e.target.value);setError('')}} maxLength={64}/><button disabled={connecting} className="secondary" type="submit">{connecting?'연결 중':'입장'}</button></div><small>공유받은 방 코드를 입력하세요.</small>{!modal&&error&&<p className="field-error" role="alert">{error}</p>}</form></section>
 <section className="recent-section"><div className="section-label"><Folder size={17}/><h2>최근 워크스페이스</h2><span>이 브라우저</span></div>{recent.length?<div className="recent-grid">{recent.map(ws=><button className="workspace-card" key={ws.id} disabled={connecting} onClick={()=>ws.mode===sharedMode?joinWorkspace(ws.id):openWorkspace(ws)}><span className="workspace-card-icon"><Folder size={23}/></span><span><strong data-no-i18n={!['Untitled workspace','코드로 연 워크스페이스'].includes(ws.name)}>{ws.name}</strong><small>{ws.language} · {ws.id}</small></span><ChevronRight size={17}/></button>)}</div>:<div className="recent-empty"><Folder size={27} strokeWidth={1.2}/><div><strong>아직 열어본 워크스페이스가 없습니다</strong><p>새 방을 만들거나 에디터를 열면 여기에 표시됩니다.</p></div><span className="empty-outline">EMPTY</span></div>}</section>
 </div><footer className="launcher-footer"><span><span className="tiny-square"/> NULLBIT STUDIO</span><span>빈 화면에서 시작되는 가능성.</span><button onClick={()=>setIntro(true)}>로고 다시 보기</button></footer>
 </>:<>
 <header className="ide-titlebar"><button className="brand" onClick={goHome} title="시작 화면"><Logo/><b>multi cheat</b><span className="brand-divider"/><span className="muted">Collaborative workspace</span></button><div className="header-actions"><LocalePicker locale={locale} setLocale={setLocale}/><button className="room-label" disabled={!session.current} onClick={copyCode} aria-label="방 코드 복사">{copied?<Check size={13}/>:<Copy size={13}/>} {room?.id}</button><span className="participant" role="status"><Users size={14}/>{session.current?syncStatus:'개인 워크스페이스'}</span><button onClick={()=>openModal('github')}><GitBranch size={15}/>GitHub 연동</button><button onClick={goHome}><Home size={15}/><span>시작 화면</span></button></div></header>
 <div className="ide-commandbar"><div className="menu-actions"><button onClick={()=>setSidebar(!sidebar)} aria-label="파일 탐색기 토글"><Files size={17}/></button><button disabled={role!=='편집'} onClick={()=>openModal('file')}>File</button><button onClick={()=>openModal('view')}>View</button><button onClick={()=>openModal('help')}>Help</button></div><div className="run-actions"><label>Language<select aria-label="언어 선택" value={language} onChange={e=>changeLanguage(e.target.value as Language)}>{languages.map(l=><option key={l}>{l}</option>)}</select></label><button className="run-button" onClick={execute}><Play size={13}/>실행</button><button onClick={studio.stop} aria-label="실행 중지"><Square size={13}/></button><label className={'auto-button '+(auto?'enabled':'')}><input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/>자동 반영</label></div><div className="command-right"><span className="ui-label">{session.current?'공동 편집':'개인 워크스페이스'}</span><select aria-label="역할 선택" value={role} onChange={e=>setRole(e.target.value)}><option>편집</option><option>플레이</option><option>관전</option></select><button onClick={()=>openModal('create')}><Plus size={14}/>새 방</button></div></div>
 <div className={'ide-grid '+(!sidebar?'sidebar-hidden':'')}>
 <nav className="activity-rail" aria-label="작업 도구"><button className={sidebar?'active':''} onClick={()=>setSidebar(!sidebar)} aria-label="파일 탐색기"><Files size={21}/></button><button onClick={()=>{setSidebar(true);setShowSearch(!showSearch)}} aria-label="파일 검색"><Search size={21}/></button><button onClick={()=>openModal('github')} aria-label="소스 관리"><GitBranch size={21}/></button><button onClick={execute} aria-label="미리보기 실행"><Play size={21}/></button><button onClick={()=>setStateTab('JSON STATE')} aria-label="JSON 상태"><Braces size={21}/></button><div className="rail-bottom"><button onClick={()=>openModal('view')} aria-label="프로젝트 설정"><Settings2 size={21}/></button></div></nav>
 {sidebar&&<aside className="explorer"><div className="panel-title">EXPLORER<button disabled={role!=='편집'} onClick={()=>openModal('file')} aria-label="파일 추가"><Plus size={15}/></button></div><div className="workspace-name"><ChevronDown size={14}/><span data-no-i18n={!!room?.name&&!['Untitled workspace','코드로 연 워크스페이스'].includes(room.name)}>{room?.name||'Untitled workspace'}</span></div>{showSearch&&<input className="search-field" placeholder="파일 이름 검색" aria-label="파일 이름 검색" value={search} onChange={e=>setSearch(e.target.value)}/>}<div className="tree"><div className="tree-folder"><ChevronDown size={13}/><Folder size={14}/>src</div>{Object.keys(files).filter(p=>p.toLowerCase().includes(search.toLowerCase())).map(p=><div className="file-row" key={p}><button className={active===p?'active':''} onClick={()=>{setActive(p);setLanguage(sourceLanguage(p))}}><FileCode2 size={14}/>{p}</button>{deleteButton(p)}</div>)}</div><div className="explorer-note">{studio.status}</div><section className="assets-panel"><div className="panel-title">ASSETS<span>{tools.assets.length}</span></div><div className={'asset-drop '+(dragging?'dragging':'')} onDragOver={e=>{e.preventDefault();setDragging(true)}} onDragLeave={()=>setDragging(false)} onDrop={e=>{e.preventDefault();pickedAssets(e.dataTransfer.files)}}><button onClick={()=>fileInput.current?.click()}><ImagePlus size={23} strokeWidth={1.2}/><strong>에셋을 드롭하세요</strong><span>이미지 · 스프라이트 · 오디오</span></button><input ref={fileInput} type="file" aria-label="에셋 파일 선택" accept="image/*,audio/*" multiple hidden onChange={e=>pickedAssets(e.target.files)}/></div>{tools.assets.map(a=><button key={a.id} onClick={()=>{tools.setPreview(a);openModal('asset')}}>{a.name}</button>)}</section><div className="explorer-footer"><span className="tiny-square"/>{room?.mode}<small>{session.current?'공동 편집':'개인 워크스페이스'}</small></div></aside>}
 <section className="editor-column" aria-label="코드 작업 공간"><div className="file-tabs" role="tablist" aria-label="파일 탭">{Object.keys(files).map(p=><div className="file-row" key={p}><button role="tab" aria-selected={active===p} className={active===p?'selected':''} onClick={()=>{setActive(p);setLanguage(sourceLanguage(p))}}><span className={'language-mark '+sourceLanguage(p).toLowerCase()}>{languageMark[sourceLanguage(p)]}</span>{p}</button>{deleteButton(p)}</div>)}<button disabled={role!=='편집'} onClick={()=>openModal('file')} aria-label="새 파일"><Plus size={14}/></button></div><div className="breadcrumb">src<ChevronRight size={12}/><FileCode2 size={12}/>{active||'파일 없음'}<span className="file-actions"><button disabled={role!=='편집'||!active} aria-label="현재 파일 삭제" onClick={()=>openModal('delete')}><Trash2 size={13}/></button>{deleted&&<button disabled={role!=='편집'} aria-label="파일 삭제 취소" onClick={undoDelete}><Undo2 size={13}/></button>}</span></div><div className="editor-body"><div className="line-numbers" aria-hidden="true">{(files[active]||'').split('\n').map((_,i)=><div key={i}>{i+1}</div>)}</div><textarea data-file={active} onCompositionStart={()=>{if(session.current)session.current.composing=true}} onCompositionEnd={()=>{if(session.current)session.current.composing=false}} ref={editor} spellCheck={false} aria-label="코드 에디터" placeholder={language==='Python'?'# 여기에 코드를 작성하세요':'// 여기에 코드를 작성하세요'} value={files[active]||''} disabled={!active} readOnly={role!=='편집'||!active} onChange={e=>writeFile(active,e.target.value)} onSelect={e=>setCaret(e.currentTarget.selectionStart===e.currentTarget.selectionEnd?e.currentTarget.selectionStart:-1)} onBlur={()=>setCaret(-1)} onKeyDown={e=>{
 if(e.nativeEvent.isComposing||e.keyCode===229)return;
 if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();execute();return}
 if(e.key==='Enter'&&role==='편집'&&!e.altKey&&!e.shiftKey){
   e.preventDefault();
   const field=e.currentTarget,start=field.selectionStart;
   const edit=newlineEdit(active,field.value,start,field.selectionEnd);
   field.setSelectionRange(start,edit.end);
   // Native insertion retains the browser's undo transaction and fires onChange.
   if(!document.execCommand?.('insertText',false,edit.insert)){
     field.setRangeText(edit.insert,start,edit.end,'end');writeFile(active,field.value);
   }
   field.setSelectionRange(edit.caret,edit.caret);setCaret(edit.caret);
   return;
 }
 if(e.key!=='Tab'||role!=='편집'||e.shiftKey||e.ctrlKey||e.metaKey||e.altKey)return;
 e.preventDefault();const field=e.currentTarget,{selectionStart:start,selectionEnd:end,value}=field;
 const match=complete(active,value,start,end),pos=match?.caret??start+4;
 flushSync(()=>writeFile(active,match?.text??value.slice(0,start)+'    '+value.slice(end)));
 field.setSelectionRange(pos,pos);setCaret(pos);
 }}/><div className="editor-watermark"><Command size={46} strokeWidth={.8}/><span>Your workspace. Your next idea.</span></div></div><div className="editor-status"><span>{role==='편집'?'Editing':'Read only'}</span><span>UTF-8</span><span>{suggestion?'Tab · '+suggestion.label:'Ctrl + Enter'}</span></div>
 <section className="bottom-panel"><div className="panel-tabs" role="tablist" aria-label="하단 패널">{['TERMINAL','LOGS','CHAT'].map(t=><button key={t} role="tab" aria-selected={bottomTab===t} className={bottomTab===t?'selected':''} onClick={()=>setBottomTab(t)}>{t}{t==='CHAT'&&<span className="tab-count">{tools.chat.length}</span>}</button>)}<span className="panel-tab-spacer"/><button onClick={()=>openModal('help')} aria-label="패널 도움말"><Keyboard size={14}/></button></div><div key={bottomTab} ref={chatPanel} role="tabpanel" className="terminal-content" onScroll={e=>{
   if(bottomTab!=='CHAT')return;
   const panel=e.currentTarget;
   followChat.current=panel.scrollHeight-panel.clientHeight-panel.scrollTop<=8;
 }}>{bottomTab==='CHAT'?<div data-no-i18n>{tools.chat.map(m=><p key={m.id}><b>{m.author}</b> {m.body}</p>)}</div>:<pre data-no-i18n>{bottomTab==='LOGS'?studio.logs.join('\n'):studio.output||studio.status}</pre>}</div><form className="terminal-input" onSubmit={e=>{e.preventDefault();if(bottomTab==='CHAT'){if(draft.trim()){followChat.current=true;tools.send(draft)}}else{studio.command(draft,active,files);setBottomTab('TERMINAL')}setDraft('')}}><span>›</span><input aria-label={bottomTab==='CHAT'?'채팅 입력':'터미널 입력'} placeholder={bottomTab==='CHAT'?'메시지 작성':studio.needsInput?'프로그램 입력':'help · run · clear'} value={draft} onChange={e=>setDraft(e.target.value)}/><button type="submit">전송</button></form></section></section>
 <section className="preview-column" aria-label="게임 뷰어와 모니터"><section className="game-panel"><div className="panel-title"><span><Monitor size={14}/>REAL-TIME GAME VIEW</span><span className="viewer-status">{studio.status}</span><button onClick={execute} aria-label="미리보기 새로고침"><RotateCcw size={14}/></button><button onClick={studio.reset} aria-label="미리보기 지우기"><Trash2 size={14}/></button><button onClick={()=>openModal('preview')} aria-label="미리보기 확대"><Maximize2 size={14}/></button></div><div className="viewer-empty"><div className="viewport-corner top-left"/><div className="viewport-corner bottom-right"/><FrameView key={studio.revision} frame={studio.current} hitboxes={hitboxes} status={studio.status}/><div></div></div><div className="viewer-options"><label><input type="checkbox" checked={hitboxes} onChange={e=>setHitboxes(e.target.checked)}/>히트박스</label><label>속도<input type="range" min=".25" max="2" step=".25" aria-label="미리보기 속도" value={speed} onChange={e=>setSpeed(Number(e.target.value))}/><span>{speed.toFixed(2)}×</span></label><button onClick={()=>openModal('view')} aria-label="미리보기 설정"><SlidersHorizontal size={14}/></button></div><div className="timeline"><button onClick={()=>studio.seek(Math.max(0,studio.index-1))} aria-label="스텝백"><SkipBack size={15}/></button><button onClick={studio.play} aria-label="미리보기 재생"><Play size={15}/></button><button onClick={studio.pause} aria-label="미리보기 일시정지"><Pause size={15}/></button><input aria-label="게임 타임라인" type="range" min={0} max={Math.max(0,studio.frames.length-1)} value={studio.index} onChange={e=>studio.seek(Number(e.target.value))} disabled={!studio.frames.length}/><span>{studio.frames.length?studio.index+1:0} / {studio.frames.length}</span></div><div className="checkpoints"><span>CHECKPOINT</span><select value={slot} onChange={e=>setSlot(e.target.value)} aria-label="체크포인트 슬롯">{['1','2','3'].map(n=><option key={n} value={n}>슬롯 {n} · {studio.slots[n]?'저장됨':'비어 있음'}</option>)}</select><button disabled={!studio.frames.length} onClick={()=>studio.checkpoint(slot)}><Save size={13}/>퀵 세이브</button><button disabled={!studio.slots[slot]} onClick={()=>studio.restore(slot)}>롤백</button></div></section>
 <div className="monitor-grid"><section className="inspector-panel"><div className="panel-tabs" role="tablist" aria-label="상태 패널">{['INSPECTOR','JSON STATE'].map(t=><button key={t} role="tab" aria-selected={stateTab===t} className={stateTab===t?'selected':''} onClick={()=>setStateTab(t)}>{t}</button>)}</div><div className="inspector-content" role="tabpanel"><pre data-no-i18n>{stateTab==='JSON STATE'?JSON.stringify(studio.current,null,2):studio.current.entities.map((e,i)=>(e.name||'#'+(i+1))+' · '+e.x+', '+e.y+' · '+e.w+'×'+e.h).join('\n')||'엔티티 없음'}</pre></div></section><section className="loop-panel"><div className="panel-title">GAME LOOP</div><dl>{[['runtime',studio.status],['elapsed',Math.round(studio.elapsed)+' ms'],['frames',studio.frames.length],['entities',studio.current.entities.length]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></section></div></section>
 </div><footer className="ide-footer"><span><GitBranch size={12}/>workspace</span><span>{room?.id}</span><span className="footer-spacer"/><span>{language}</span><span>UTF-8</span><span>{session.current?syncStatus:'개인 워크스페이스'}</span><span>NULLBIT STUDIO</span></footer>
 </>}
 <dialog ref={dialog} aria-label="워크스페이스 설정 창" className={'dialog '+(modal==='preview'?'wide-dialog':'')} onCancel={()=>setModal('')} onClick={e=>{if(e.target===e.currentTarget)setModal('')}}><div className="dialog-shell"><button className="dialog-close" aria-label="닫기" onClick={()=>setModal('')}><X size={19}/></button>
 {modal==='create'&&<><span className="eyebrow">NEW WORKSPACE</span><h2>새 방 만들기</h2><p>방 이름과 작업 모드를 정해 주세요.</p><form onSubmit={e=>{e.preventDefault();createWorkspace()}}><label>방 이름<input autoFocus aria-label="방 이름" placeholder="Untitled workspace" maxLength={40} value={roomName} onChange={e=>setRoomName(e.target.value)}/></label><label>작업 모드<select aria-label="방 모드" value={mode} onChange={e=>setMode(e.target.value)}><option>협업 워크스페이스</option><option>개인 워크스페이스</option></select></label><label>언어 프리셋<select aria-label="새 방 언어" value={language} onChange={e=>setLanguage(e.target.value as Language)}>{languages.map(l=><option key={l}>{l}</option>)}</select></label><div className="info-box">협업 방에서는 코드를 함께 편집합니다. 개인 방은 이 브라우저에서 열립니다.</div>{error&&<p className="field-error" role="alert">{error}</p>}<button disabled={connecting} className="primary full">{connecting?'연결 중':'워크스페이스 만들기'}</button></form></>}
 {modal==='delete'&&<><h2>파일 삭제</h2><p data-no-i18n>{deleteTarget}</p><p>공유 방에서는 다른 참가자에게도 삭제가 반영됩니다. 삭제 취소로 복원할 수 있습니다.</p><div className="hero-actions"><button className="secondary" onClick={()=>setModal('')}>취소</button><button className="primary" disabled={!(deleteTarget in files)} onClick={removeCurrentFile}>삭제</button></div></>}
 {modal==='file'&&<><span className="eyebrow">PROJECT FILE</span><h2>새 파일 만들기</h2><p>파일 종류와 기본 틀을 선택하세요. 기존 파일은 변경하지 않습니다.</p><form onSubmit={e=>{e.preventDefault();addFile()}}><label>파일 종류<select aria-label="파일 종류" value={fileType} onChange={e=>{const ext=e.target.value as FileType;setFileType(ext);setNewFile(name=>name.includes('.')?name.slice(0,name.lastIndexOf('.'))+'.'+ext:name);setError('')}}>{fileTypes.map(ext=><option key={ext} value={ext}>.{ext}</option>)}</select></label><small>폴더/파일명으로 패키지 경로를 만들 수 있습니다.</small><label>파일 이름<input autoFocus value={newFile} aria-label="새 파일 이름" placeholder={fileType==='java'?'App.java':'untitled.'+fileType} onChange={e=>{const name=e.target.value;setNewFile(name);const ext=name.split('.').pop() as FileType;if(fileTypes.includes(ext))setFileType(ext);setError('')}}/></label><label className="setting-row">기본 틀 포함<input aria-label="기본 틀 포함" type="checkbox" checked={withTemplate} onChange={e=>setWithTemplate(e.target.checked)}/></label><small>Java는 파일명과 같은 클래스 및 main 메서드를 만듭니다.</small>{newFile.trim()&&<div className="template-preview"><strong data-no-i18n>{proposedFile}</strong><pre data-no-i18n>{withTemplate&&validFilename(proposedFile)?fileTemplate(proposedFile,locale):''}</pre></div>}{error&&<p className="field-error" role="alert">{error}</p>}<button className="primary full">파일 만들기</button></form></>}
 {modal==='github'&&<><span className="eyebrow">SOURCE CONTROL</span><h2>GitHub 연동</h2><GitHubFile file={active} code={content} editable={role==='편집'} load={v=>writeFile(active,v)}/><a className="secondary full" href="https://github.com/chsh3462-byte/multi-cheat" target="_blank" rel="noreferrer">multi cheat 소스 저장소 열기</a></>}
 {modal==='view'&&<><span className="eyebrow">WORKSPACE SETTINGS</span><h2>화면 설정</h2><p>작업 화면의 표시 옵션을 조절하세요.</p><label className="setting-row">파일 탐색기<input type="checkbox" checked={sidebar} onChange={e=>setSidebar(e.target.checked)}/></label><label className="setting-row">히트박스 표시<input type="checkbox" checked={hitboxes} onChange={e=>setHitboxes(e.target.checked)}/></label><label className="setting-row">자동 반영<input type="checkbox" checked={auto} onChange={e=>setAuto(e.target.checked)}/></label><button className="secondary full" onClick={goHome}><Home size={16}/>시작 화면으로</button></>}
 {modal==='help'&&<><span className="eyebrow">GETTING STARTED</span><h2>워크스페이스 둘러보기</h2><p>방 코드를 공유하고 같은 파일을 열어 함께 편집하세요.</p><ul className="help-list"><li>File 메뉴에서 빈 파일을 추가하고 에디터에 입력할 수 있습니다.</li><li>하단 탭과 인스펙터 탭을 눌러 패널을 전환하세요.</li><li>pri, log, sout 등 코드 앞부분을 입력하고 Tab으로 완성하세요. Ctrl + Enter로 실행합니다.</li><li>상단 시작 화면 버튼으로 런처에 돌아갈 수 있습니다.</li></ul></>}
 {modal==='asset'&&tools.preview&&<><h2>{tools.preview.name}</h2>{tools.preview.type.startsWith('image/')?<img style={{maxWidth:'100%'}} src={tools.assetUrl(tools.preview)} alt={tools.preview.name}/>:<audio controls src={tools.assetUrl(tools.preview)}/>}</>}
 {modal==='preview'&&<><span className="eyebrow">VIEWPORT</span><h2>게임 미리보기</h2><div className="expanded-preview"><FrameView key={studio.revision} frame={studio.current} hitboxes={hitboxes} status={studio.status}/></div></>}
 </div></dialog>
 {notice&&<div className="toast" role="status"><CheckCircle2 size={17}/><span>{notice}</span><button aria-label="알림 닫기" onClick={()=>setNotice('')}><X size={14}/></button></div>}
 </main>,locale);
}
function CodeIcon(){return <FileCode2 size={17}/>}
