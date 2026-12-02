import {validPath} from '../../../lib/project';
import {env} from 'cloudflare:workers';
const reply=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(req:Request){
 const raw=await req.text();if(raw.length>5000)return reply({error:'요청 한도 초과'},413);
 let b:any;try{b=JSON.parse(raw)}catch{return reply({error:'JSON 오류'},400)}
 if(!/^[a-f0-9]{24}$/.test(b.room||'')||!/^[a-f0-9-]{36}$/.test(b.peer||''))return reply({error:'방/참가자 오류'},400);
 if(!await env.DB!.prepare('SELECT id FROM rooms WHERE id=?').bind(b.room).first())return reply({error:'방 없음'},404);
 const now=Date.now(),p=b.presence;
 if(!p||typeof p.name!=='string'||p.name.length>24||(!['javascript','python','java'].includes(p.file)&&!(typeof p.file==='string'&&validPath(p.file)))||![p.line,p.column,p.scroll].every(Number.isFinite)||!Number.isInteger(p.line)||!Number.isInteger(p.column)||p.line<1||p.line>40001||p.column<0||p.column>40000||p.scroll<0||p.scroll>1000000)return reply({error:'커서 오류'},400);
 await env.DB!.prepare('INSERT INTO presence (id,room,payload,updated) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET payload=excluded.payload,updated=excluded.updated,room=excluded.room').bind(b.peer,b.room,JSON.stringify(p),now).run();
 if(b.message!==undefined){
 if(typeof b.message!=='string'||!b.message.trim()||b.message.length>1000||!/^[a-f0-9-]{36}$/.test(b.messageId||''))return reply({error:'메시지 오류'},400);
 await env.DB!.prepare('INSERT OR IGNORE INTO chat (id,room,peer,name,message,created) VALUES (?,?,?,?,?,?)').bind(b.messageId,b.room,b.peer,p.name,b.message.trim(),now).run();
 }
 const [peers,messages]=await Promise.all([
 env.DB!.prepare('SELECT id,payload,updated FROM presence WHERE room=? AND updated>?').bind(b.room,now-10000).all<any>(),
 env.DB!.prepare('SELECT id,peer,name,message,created FROM chat WHERE room=? ORDER BY created DESC LIMIT 60').bind(b.room).all<any>()]);
 // Bounded retention; room records remain separate.
 await env.DB!.batch([env.DB!.prepare('DELETE FROM presence WHERE room=? AND updated<?').bind(b.room,now-60000),env.DB!.prepare('DELETE FROM chat WHERE room=? AND id NOT IN (SELECT id FROM chat WHERE room=? ORDER BY created DESC LIMIT 200)').bind(b.room,b.room)]);
 return reply({peers:peers.results.map(p=>({id:p.id,...JSON.parse(p.payload)})),messages:messages.results.reverse(),transport:'polling',interval:1000});
}