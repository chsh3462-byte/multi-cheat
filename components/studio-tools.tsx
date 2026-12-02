'use client';
import {useEffect,useRef,useState,type RefObject} from 'react';
import type {Language} from '../lib/examples';
import type {GameState} from '../lib/protocol';
export type Peer={id:string;name:string;file:string;line:number;column:number;scroll:number};
export type Asset={name:string;url:string;type:string;size:number};
export type Dependency={kind:'pip'|'npm';name:string;version:string};
const palette=['#8bd6ff','#be9aff','#f1b372','#86d7ac','#ed93c0','#e2d777'];
export const peerColor=(id:string)=>'hsl('+((parseInt(id.replaceAll('-','').slice(0,8),16)||0)/4294967296*360)+' 68% 75%)';
const checked=async(r:Response)=>{const d:any=await r.json();if(!r.ok)throw Error(d.error||'요청 실패');return d};
export function useCollaboration(room:string,language:string,editor:RefObject<HTMLTextAreaElement|null>,setLanguage:(l:string)=>void){
 const [peers,setPeers]=useState<Peer[]>([]),[messages,setMessages]=useState<any[]>([]),[follow,setFollow]=useState(''),[name,setName]=useState(''),[error,setError]=useState('');
 const peer=useRef(''),current=useRef({room,language,name}),pos=useRef({line:1,column:0,scroll:0}),flight=useRef(false);
 current.current={room,language,name};
 useEffect(()=>{peer.current=crypto.randomUUID();setName(localStorage.getItem('mc-name')||'Coder '+peer.current.slice(0,4))},[]);
 function cursor(){const el=editor.current;if(!el)return;const before=el.value.slice(0,el.selectionStart),a=before.split('\n');pos.current={line:a.length,column:a[a.length-1].length,scroll:el.scrollTop}}
 async function sync(message?:string){
 const c=current.current;if(!c.room||!peer.current||flight.current&&!message)return;
 flight.current=true;
 try{const d=await fetch('./api/collaboration',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({room:c.room,peer:peer.current,presence:{name:c.name.slice(0,24),file:c.language,...pos.current},...(message?{message,messageId:crypto.randomUUID()}: {})})}).then(checked);
 if(current.current.room===c.room){setPeers(d.peers);setMessages(d.messages);setError('')}
 }catch(e){setError(String(e));if(message)throw e}finally{flight.current=false}
 }
 useEffect(()=>{setPeers([]);setMessages([]);setFollow('');sync();const t=setInterval(()=>sync(),1000);return()=>clearInterval(t)},[room]);
 useEffect(()=>{const p=peers.find(p=>p.id===follow);if(!p){if(follow)setFollow('');return}setLanguage(p.file);requestAnimationFrame(()=>{if(editor.current){editor.current.scrollTop=p.scroll;editor.current.dispatchEvent(new Event('scroll',{bubbles:true}))}})},[peers,follow]);
 function rename(s:string){setName(s.slice(0,24));localStorage.setItem('mc-name',s.slice(0,24))}
 return {peers:peers.filter(p=>p.id!==peer.current),messages,follow,setFollow,name,rename,cursor,send:sync,error};
}
export function Collaborators({collab:c}:any){return <div className="collaborators"><input aria-label="내 표시 이름" title="내 표시 이름" value={c.name} maxLength={24} onChange={e=>c.rename(e.target.value)}/>{c.peers.map((p:Peer)=><button key={p.id} className={'peer-avatar '+(c.follow===p.id?'following':'')} style={{borderColor:peerColor(p.id),color:peerColor(p.id)}} title={p.name+' · '+p.file+':'+p.line+' · 클릭하여 팔로우'} aria-label={p.name+' 팔로우'} onClick={()=>c.setFollow(c.follow===p.id?'':p.id)}>{p.name.slice(0,2)}</button>)}{c.follow&&<button onClick={()=>c.setFollow('')}>팔로우 해제</button>}</div>}
export function RemoteCursors({peers,file,editor}:{peers:Peer[];file:string;editor:RefObject<HTMLTextAreaElement|null>}){
 const [scroll,setScroll]=useState({top:0,left:0}),[metric,setMetric]=useState({line:24,char:7.8,pad:10});
 useEffect(()=>{const el=editor.current;if(!el)return;const f=()=>{setScroll({top:el.scrollTop,left:el.scrollLeft});const s=getComputedStyle(el);setMetric({line:parseFloat(s.lineHeight)||24,char:parseFloat(s.fontSize)*.6,pad:parseFloat(s.paddingTop)||10})};f();el.addEventListener('scroll',f);window.addEventListener('resize',f);return()=>{el.removeEventListener('scroll',f);window.removeEventListener('resize',f)}},[]);
 return <div className="remote-cursors" aria-label="협업자 커서">{peers.filter(p=>p.file===file).map(p=><span key={p.id} className="remote-caret" style={{top:metric.pad+(p.line-1)*metric.line-scroll.top,left:10+p.column*metric.char-scroll.left,borderColor:peerColor(p.id)}}><b style={{background:peerColor(p.id)}}>{p.name} · {p.line}</b></span>)}</div>
}
export function Chat({room,collab:c}:{room:string;collab:any}){
 const [text,setText]=useState(''),[sending,setSending]=useState(false),[error,setError]=useState('');
 return <div className="chat-panel"><div className="chat-history" role="log">{!room?<p>방을 만들거나 입장하면 채팅을 시작할 수 있습니다.</p>:c.messages.length?c.messages.map((m:any)=><div key={m.id}><b style={{color:peerColor(m.peer)}}>{m.name}</b><time>{new Date(m.created).toLocaleTimeString()}</time><p>{m.message}</p></div>):<p>팀원에게 첫 메시지를 보내세요.</p>}</div><form onSubmit={async e=>{e.preventDefault();if(!text.trim())return;setSending(true);try{await c.send(text);setText('');setError('')}catch(e){setError(String(e))}finally{setSending(false)}}}><input aria-label="채팅 메시지" disabled={!room||sending} value={text} maxLength={1000} onChange={e=>setText(e.target.value)} placeholder="팀에 메시지 보내기…"/><button disabled={!room||sending}>전송</button><button type="button" disabled title="WebRTC signaling / TURN 서버 연결 예정">음성 · 준비 중</button></form>{(error||c.error)&&<small role="alert">{error||c.error}</small>}</div>
}
export function useAssets(room:string){
 const [assets,setAssets]=useState<Asset[]>([]),[error,setError]=useState('');
 async function refresh(){if(!room){setAssets([]);return}try{const d=await fetch('./api/assets?room='+room).then(checked);setAssets(d.assets);setError('')}catch(e){setError(String(e))}}
 useEffect(()=>{setAssets([]);refresh();const t=setInterval(refresh,5000);return()=>clearInterval(t)},[room]);
 return {assets,refresh,error};
}
export function AssetManager({room,client,owner,assets,refresh,error,notify,applySprite}:{room:string;client:string;owner:boolean;assets:Asset[];refresh:()=>Promise<void>;error:string;notify:(s:string)=>void;applySprite:(p:string)=>void}){
 const [busy,setBusy]=useState(false),[preview,setPreview]=useState<Asset|null>(null);
 async function upload(list:FileList|null){if(!room||!owner){notify('방을 만들고 진행자로 연결하세요.');return}if(!list)return;setBusy(true);try{for(const file of Array.from(list)){const f=new FormData();f.set('file',file);f.set('client',client);await fetch('./api/assets?room='+room,{method:'POST',body:f}).then(checked)}await refresh();notify('업로드 완료 · 다음 Run부터 런타임에서 사용됩니다.')}catch(e){notify(String(e))}finally{setBusy(false)}}
 return <section className="asset-manager"><div className="section-heading">ASSETS <span>{assets.length}</span></div><label className="asset-drop" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();upload(e.dataTransfer.files)}}>{busy?'업로드 중…':'이미지 · 오디오 드롭 또는 선택'}<input type="file" aria-label="에셋 업로드" accept="image/png,image/jpeg,image/webp,image/gif,audio/mpeg,audio/wav,audio/ogg" multiple disabled={busy||!room||!owner} onChange={e=>{upload(e.target.files);e.target.value=''}}/></label><small>영문 파일명 · 파일당 2 MB</small><div className="asset-list">{assets.map(a=><div key={a.name}><button onClick={()=>setPreview(preview?.name===a.name?null:a)} title={'assets/'+a.name}>{a.type.startsWith('image')?'▧':'♫'} {a.name}</button><button disabled={!owner} aria-label={a.name+' 삭제'} onClick={async()=>{try{await fetch('./api/assets?room='+room+'&name='+encodeURIComponent(a.name),{method:'DELETE',headers:{'X-Client':client}}).then(checked);setPreview(null);await refresh()}catch(e){notify(String(e))}}}>×</button></div>)}</div>{preview&&<div className="asset-preview">{preview.type.startsWith('image')?<img src={preview.url} alt={preview.name}/>:<audio src={preview.url} controls/>}<code>assets/{preview.name}</code>{preview.type.startsWith("image")&&<button disabled={!owner} onClick={()=>applySprite("assets/"+preview.name)}>플레이어에 적용</button>}<button onClick={()=>navigator.clipboard.writeText('assets/'+preview.name).then(()=>notify('상대 경로 복사됨')).catch(()=>notify('assets/'+preview.name))}>경로 복사</button></div>}{error&&<small>{error}</small>}</section>
}
function NumberField({label,value,disabled,onChange}:{label:string;value:number;disabled:boolean;onChange:(v:number)=>void}){
 const [text,setText]=useState(String(value)),[focus,setFocus]=useState(false);
 useEffect(()=>{if(!focus)setText(String(Math.round(value*100)/100))},[value,focus]);
 function commit(){setFocus(false);const n=Number(text);if(text.trim()&&Number.isFinite(n)&&n!==value)onChange(n);else setText(String(value))}
 return <label className="inspector-field"><span>{label}</span><input type="number" step="any" aria-label={'속성 '+label} disabled={disabled} value={text} onFocus={()=>setFocus(true)} onChange={e=>setText(e.target.value)} onBlur={commit} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/></label>
}
export function Inspector({state:s,disabled,apply}:{state:GameState;disabled:boolean;apply:(s:GameState)=>void}){
 const field=(label:string,value:number,f:(n:GameState,v:number)=>void)=><NumberField key={label} label={label} value={value} disabled={disabled} onChange={v=>{const n=structuredClone(s);f(n,v);apply(n)}}/>;
 return <div className="inspector-tree"><small>값 편집 후 Enter · 게임이 일시 정지됩니다.</small><details open><summary>◈ player</summary>{field('x',s.player.x,(n,v)=>n.player.x=v)}{field('y',s.player.y,(n,v)=>n.player.y=v)}{field('hp',s.hp,(n,v)=>n.hp=v)}{field('speed',s.speed,(n,v)=>n.speed=v)}</details>{field('score',s.score,(n,v)=>n.score=v)}<details><summary>entities [{s.entities?.length||0}]</summary>{s.entities?.map((e,i)=><details key={e.id}><summary>{e.id} · {e.kind}</summary>{(["x","y","hp","width","height","radius"] as const).filter(k=>typeof e[k]==="number").map(k=>field(e.id+" "+k,e[k] as number,(n,v)=>{(n.entities![i] as any)[k]=v}))}</details>)}</details><details><summary>◇ coins [{s.coins.length}]</summary>{s.coins.map((c,i)=><details key={i}><summary>coin {i}</summary>{c.map((v,j)=>field('coin '+i+' '+['x','y'][j],v,(n,x)=>n.coins[i][j]=x))}</details>)}</details><details><summary>▣ walls [{s.walls.length}]</summary>{s.walls.map((c,i)=><details key={i}><summary>wall {i}</summary>{c.map((v,j)=>field('wall '+i+' '+['x','y','width','height'][j],v,(n,x)=>n.walls[i][j]=x))}</details>)}</details></div>
}
export function Packages({items,onChange}:{items:Dependency[];onChange:(v:Dependency[])=>void}){
 const [kind,setKind]=useState<'pip'|'npm'>('pip'),[query,setQuery]=useState(''),[result,setResult]=useState<Dependency|null>(null),[status,setStatus]=useState('');
 async function search(){setResult(null);if(!/^(@[a-z0-9._-]+\/)?[a-z0-9._-]+$/i.test(query)){setStatus('정확한 패키지 이름을 입력하세요.');return}setStatus('공식 레지스트리 조회 중…');try{const r=await fetch(kind==='pip'?'https://pypi.org/pypi/'+encodeURIComponent(query)+'/json':'https://registry.npmjs.org/'+encodeURIComponent(query)+'/latest');if(!r.ok)throw Error('패키지를 찾을 수 없습니다.');const d:any=await r.json();setResult({kind,name:kind==='pip'?d.info.name:d.name,version:kind==='pip'?d.info.version:d.version});setStatus('')}catch(e){setStatus(String(e))}}
 return <div className="packages-panel"><div className="eyebrow">PROJECT SETTINGS</div><h2>패키지 관리자</h2><p>pip: Pyodide 호환 wheel · npm: 브라우저 ESM. 추가 후 Run을 눌러 적용하세요.</p><form onSubmit={e=>{e.preventDefault();search()}}><select aria-label="패키지 레지스트리" value={kind} onChange={e=>{setKind(e.target.value as any);setResult(null)}}><option>pip</option><option>npm</option></select><input aria-label="패키지 이름" value={query} onChange={e=>setQuery(e.target.value)} placeholder={kind==='pip'?'예: humanize':'예: lodash-es'}/><button>검색</button></form><p role="status">{status}</p>{result&&<div className="package-row"><code>{result.name}@{result.version}</code><button onClick={()=>{onChange([...items.filter(p=>!(p.name===result.name&&p.kind===result.kind)),result]);setResult(null);setStatus('프로젝트에 추가됨 · 다음 실행 시 설치')}}>추가</button></div>}{items.map(p=><div className="package-row" key={p.kind+p.name}><code>{p.kind} · {p.name}@{p.version}</code><button aria-label={p.name+' 제거'} onClick={()=>onChange(items.filter(x=>x!==p))}>제거</button></div>)}<p>JS: <code>await packages.import('패키지명')</code><br/>Python: <code>import 패키지명</code><br/>Java Maven/Gradle, Node 전용 패키지는 지원하지 않습니다.</p></div>
}
