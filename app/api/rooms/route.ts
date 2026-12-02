import {validateProject} from '../../../lib/project';
import {env} from 'cloudflare:workers';
import {parseState} from '../../../lib/protocol';
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(req:Request){
const id=new URL(req.url).searchParams.get('id')||'';
if(!/^[a-f0-9]{24}$/.test(id))return reply({error:'올바른 방 코드를 입력하세요.'},400);
const row=await env.DB!.prepare('SELECT * FROM rooms WHERE id=?').bind(id).first<any>();
if(!row)return reply({error:'방을 찾을 수 없습니다.'},404);
return reply({id:row.id,revision:row.revision,lease:row.lease,updated:row.updated,payload:JSON.parse(row.payload)});}
export async function POST(req:Request){
const raw=await req.text();if(raw.length>300000)return reply({error:'요청이 너무 큽니다.'},413);
let b:any;try{b=JSON.parse(raw)}catch{return reply({error:'잘못된 JSON'},400)}
if(!/^[a-f0-9-]{36}$/.test(b.client||''))return reply({error:'잘못된 client'},400);
const now=Date.now();
if(b.action==='create'||b.action==='save'){
 const p=b.payload;
 if(p?.project!==undefined&&!validateProject(p.project))return reply({error:'프로젝트 오류'},400);
 if(p?.dependencies!==undefined&&(!Array.isArray(p.dependencies)||p.dependencies.length>30||!p.dependencies.every((d:any)=>d&&['pip','npm'].includes(d.kind)&&typeof d.name==='string'&&/^(@[a-z0-9._-]+\/)?[a-z0-9._-]+$/i.test(d.name)&&typeof d.version==='string'&&/^[0-9a-zA-Z.+_-]{1,60}$/.test(d.version))))return reply({error:'패키지 데이터 오류'},400);
 if(!p||!['javascript','python','java'].includes(p.language)||!p.files||!['javascript','python','java'].every(k=>typeof p.files[k]==='string'&&p.files[k].length<=40000)||!Array.isArray(p.logs)||p.logs.length>100||!p.logs.every((l:any)=>l&&typeof l.time==='string'&&typeof l.message==='string'&&l.message.length<=2000&&['info','success','error'].includes(l.kind))||!['ready','loading','running','paused','error'].includes(p.status))return reply({error:'잘못된 방 데이터'},400);
 try{parseState(p.state)}catch{return reply({error:'잘못된 게임 상태'},400)}
}
if(b.action==='create'){
const id=crypto.randomUUID().replaceAll('-','').slice(0,24);
await env.DB!.prepare('INSERT INTO rooms (id,payload,revision,controller,lease,updated) VALUES (?,?,0,?,?,?)').bind(id,JSON.stringify(b.payload||{}),b.client,now+15000,now).run();
return reply({id,revision:0,controller:b.client,lease:now+15000});}
if(!/^[a-f0-9]{24}$/.test(b.id||''))return reply({error:'잘못된 방 코드'},400);
if(b.action==='release'){const r=await env.DB!.prepare('UPDATE rooms SET lease=0 WHERE id=? AND controller=?').bind(b.id,b.client).run();return reply({ok:r.meta.changes===1},r.meta.changes===1?200:403)}
if(b.action==='claim'){
const result=await env.DB!.prepare('UPDATE rooms SET controller=?,lease=? WHERE id=? AND (lease<? OR controller=?)').bind(b.client,now+15000,b.id,now,b.client).run();
return reply({ok:result.meta.changes===1},result.meta.changes===1?200:409);}
if(b.action==='save'&&Number.isInteger(b.revision)){
const result=await env.DB!.prepare('UPDATE rooms SET payload=?,revision=revision+1,lease=?,updated=? WHERE id=? AND controller=? AND revision=? AND lease>=?').bind(JSON.stringify(b.payload),now+15000,now,b.id,b.client,b.revision,now).run();
return reply({ok:result.meta.changes===1,revision:b.revision+1},result.meta.changes===1?200:409);}
return reply({error:'지원하지 않는 요청'},400);}